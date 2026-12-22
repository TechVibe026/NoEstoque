package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.auth.SessionIdentity;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/organizations/{org}/approval-requests")
class ApprovalController {
    private final ApprovalService service;

    ApprovalController(ApprovalService service) { this.service = service; }

    @PostMapping
    ApprovalService.Proposal propose(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org,
                                    @RequestHeader("Idempotency-Key") String key,
                                    @RequestBody ApprovalService.Request body) {
        return service.propose(actor, org, key, body);
    }

    @GetMapping
    List<ApprovalService.Proposal> pending(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org) {
        return service.list(actor, org, false);
    }

    @GetMapping("/report")
    List<ApprovalService.Proposal> report(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org) {
        return service.list(actor, org, true);
    }

    @PostMapping("/{id}/decision")
    ApprovalService.Proposal decide(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org,
                                   @PathVariable long id, @RequestBody ApprovalService.Review body) {
        return service.decide(actor, org, id, body);
    }
}
