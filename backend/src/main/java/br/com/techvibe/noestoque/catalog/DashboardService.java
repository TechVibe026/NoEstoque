package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.auth.OrganizationAccess;
import br.com.techvibe.noestoque.auth.SessionIdentity;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.BAD_REQUEST;

@Service
public class DashboardService {
    private static final ZoneId ZONE = ZoneId.of("America/Sao_Paulo");
    private static final String SOURCE = """
            from stock_movements m
            join stock_movement_items i on i.movement_id=m.id
            join products p on p.id=m.product_id and p.organization_id=m.organization_id
            join units u on u.id=p.unit_id
            where m.organization_id=? and m.created_at>=? and m.created_at<?
            """;

    // Rows predating V10 have no balance snapshots. Their original type determines direction.
    private static final String TOTALS = """
            select p.id, p.name, p.sku, u.code, count(*) as operations,
                sum(case when m.movement_type in ('ENTRY','RETURN_IN','ADJUSTMENT_IN')
                         or (m.movement_type='COUNT_ADJUSTMENT' and i.balance_after>i.balance_before)
                         then i.quantity else 0 end) as incoming,
                sum(case when m.movement_type in ('EXIT','RETURN_OUT','ADJUSTMENT_OUT','LOSS')
                         or (m.movement_type='COUNT_ADJUSTMENT' and i.balance_after<i.balance_before)
                         then i.quantity else 0 end) as outgoing,
                sum(case when m.movement_type='EXIT' and m.reason='SALE' then i.quantity else 0 end) as sold
            """ + SOURCE + " group by p.id, p.name, p.sku, u.code order by u.code, sold desc, p.id";

    private static final String RECENT = """
            select m.id, p.id, p.name, p.sku, u.code, m.movement_type, m.reason, i.quantity,
                   i.balance_before, i.balance_after, m.created_at
            """ + SOURCE + " order by m.created_at desc, m.id desc limit 10";

    record Recent(long id, long productId, String name, String sku, String unit, String type, String reason,
                  BigDecimal quantity, BigDecimal balanceBefore, BigDecimal balanceAfter, Instant createdAt) {}
    record Sale(long productId, String name, String sku, BigDecimal quantity) {}
    record UnitMetrics(String unit, BigDecimal incoming, BigDecimal outgoing, BigDecimal sold,
                       List<Sale> topSales) {}
    record Panel(LocalDate from, LocalDate to, String timeZone, int activeProducts, int lowStockCount,
                 int zeroStockCount, int adequateCount, int withoutMovementsCount, long movementCount,
                 List<Product> lowStock, List<Product> zeroStock, List<Product> withoutMovements,
                 List<UnitMetrics> byUnit, List<Recent> recentMovements, Recent lastMovement) {}

    private static final class Totals {
        BigDecimal incoming = BigDecimal.ZERO;
        BigDecimal outgoing = BigDecimal.ZERO;
        BigDecimal sold = BigDecimal.ZERO;
        final List<Sale> sales = new ArrayList<>();
    }

    private final OrganizationAccess access;
    private final CatalogService catalog;
    private final JdbcTemplate db;
    private final Clock clock;

    DashboardService(OrganizationAccess access, CatalogService catalog, JdbcTemplate db, Clock clock) {
        this.access = access;
        this.catalog = catalog;
        this.db = db;
        this.clock = clock;
    }

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public Panel load(SessionIdentity actor, long org, LocalDate from, LocalDate to) {
        access.require(actor, org, OrganizationAccess.Action.DASHBOARD_READ);
        if (to == null) to = LocalDate.now(clock.withZone(ZONE));
        if (to.getYear() < 1 || to.getYear() > 9999) throw new ResponseStatusException(BAD_REQUEST);
        if (from == null) from = to.minusDays(29);
        if (from.getYear() < 1 || from.isAfter(to)) throw new ResponseStatusException(BAD_REQUEST);
        var start = Timestamp.from(from.atStartOfDay(ZONE).toInstant());
        var end = Timestamp.from(to.plusDays(1).atStartOfDay(ZONE).toInstant());

        var units = new LinkedHashMap<String, Totals>();
        var moved = new HashSet<Long>();
        long count = db.query(TOTALS, rs -> {
            long operations = 0;
            while (rs.next()) {
                long product = rs.getLong("id");
                moved.add(product);
                operations += rs.getLong("operations");
                var totals = units.computeIfAbsent(rs.getString("code"), code -> new Totals());
                totals.incoming = totals.incoming.add(rs.getBigDecimal("incoming"));
                totals.outgoing = totals.outgoing.add(rs.getBigDecimal("outgoing"));
                BigDecimal sold = rs.getBigDecimal("sold");
                totals.sold = totals.sold.add(sold);
                if (sold.signum() > 0 && totals.sales.size() < 10)
                    totals.sales.add(new Sale(product, rs.getString("name"), rs.getString("sku"), sold));
            }
            return operations;
        }, org, start, end);
        var metrics = new ArrayList<UnitMetrics>();
        units.forEach((unit, t) -> metrics.add(new UnitMetrics(unit, t.incoming, t.outgoing, t.sold, t.sales)));

        var active = catalog.list(actor, org, "", true);
        var low = active.stream().filter(p -> p.stockStatus() == Product.StockStatus.LOW).toList();
        var zero = active.stream().filter(p -> p.stockStatus() == Product.StockStatus.ZERO).toList();
        var idle = active.stream().filter(p -> !moved.contains(p.id())).toList();
        var recent = db.query(RECENT, (rs, index) -> new Recent(rs.getLong(1), rs.getLong(2),
                rs.getString(3), rs.getString(4), rs.getString(5), rs.getString(6), rs.getString(7),
                rs.getBigDecimal(8), rs.getBigDecimal(9), rs.getBigDecimal(10), rs.getTimestamp(11).toInstant()),
                org, start, end);
        return new Panel(from, to, ZONE.getId(), active.size(), low.size(), zero.size(),
                active.size() - low.size() - zero.size(), idle.size(), count, low, zero, idle, metrics, recent,
                recent.isEmpty() ? null : recent.getFirst());
    }
}
