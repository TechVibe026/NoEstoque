package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.auth.SessionIdentity;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/organizations/{org}/stock-movements")
class StockController {
    private final StockEngine engine;

    StockController(StockEngine engine) { this.engine = engine; }

    @PostMapping
    StockEngine.Movement post(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org,
                              @RequestHeader("Idempotency-Key") String key,
                              @RequestBody StockEngine.Request request) {
        return engine.post(actor, org, key, request);
    }

    @GetMapping
    List<StockEngine.Movement> history(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org,
                                       @RequestParam long productId) {
        return engine.history(actor, org, productId);
    }
}
