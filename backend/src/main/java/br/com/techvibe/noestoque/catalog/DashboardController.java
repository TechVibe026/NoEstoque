package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.auth.SessionIdentity;
import java.time.LocalDate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
class DashboardController {
    private final DashboardService service;

    DashboardController(DashboardService service) { this.service = service; }

    @GetMapping("/api/v1/organizations/{org}/dashboard")
    DashboardService.Panel dashboard(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org,
                                     @RequestParam(required = false) LocalDate from,
                                     @RequestParam(required = false) LocalDate to) {
        return service.load(actor, org, from, to);
    }
}
