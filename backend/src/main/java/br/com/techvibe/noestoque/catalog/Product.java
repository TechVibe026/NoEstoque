package br.com.techvibe.noestoque.catalog;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

record Product(long id, String name, String sku, String description, Long categoryId,
               String unit, BigDecimal minimumStock, BigDecimal balance, boolean active,
               Instant createdAt, Instant updatedAt) {

    enum StockStatus { ZERO, LOW, ADEQUATE }

    @com.fasterxml.jackson.annotation.JsonProperty("stockStatus")
    public StockStatus stockStatus() {
        if (balance.signum() == 0) return StockStatus.ZERO;
        return balance.compareTo(minimumStock) <= 0 ? StockStatus.LOW : StockStatus.ADEQUATE;
    }

    record Input(@NotBlank @Size(max = 150) String name,
                 @NotBlank @Size(max = 80) String sku,
                 @Size(max = 500) String description,
                 @Positive Long categoryId,
                 @NotBlank @Size(max = 10) String unit,
                 @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 3) BigDecimal minimumStock) {
        void validateUnit(Unit measure) {
            if (!measure.allowsFraction() && minimumStock.stripTrailingZeros().scale() > 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            }
        }
    }

    record Unit(long id, String code, String name, boolean allowsFraction) {}
    record Category(long id, String name) {}
    record CategoryInput(@NotBlank @Size(max = 100) String name) {}
}
