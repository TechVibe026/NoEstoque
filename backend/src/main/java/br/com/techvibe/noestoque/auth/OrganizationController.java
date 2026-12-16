package br.com.techvibe.noestoque.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/organizations/{id}")
class OrganizationController {
    record Rename(@NotBlank @Size(max = 120) String name) {}
    record Employee(@NotBlank @Size(max = 120) String name,
                    @NotBlank @Email @Size(max = 180) String email) {}

    private final OrganizationService service;

    OrganizationController(OrganizationService service) { this.service = service; }

    @GetMapping
    OrganizationService.Company get(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long id) {
        return service.get(actor, id);
    }

    @PatchMapping
    OrganizationService.Company rename(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long id,
                                       @Valid @RequestBody Rename input) {
        return service.rename(actor, id, input.name());
    }

    @GetMapping("/members")
    List<OrganizationService.Member> members(@AuthenticationPrincipal SessionIdentity actor,
                                             @PathVariable long id) {
        return service.members(actor, id);
    }

    @PostMapping("/members")
    @ResponseStatus(HttpStatus.CREATED)
    OrganizationService.Member create(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long id,
                                      @Valid @RequestBody Employee input) {
        return service.createEmployee(actor, id, input.name(), input.email());
    }

    @DeleteMapping("/members/{memberId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deactivate(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long id,
                    @PathVariable long memberId) {
        service.deactivate(actor, id, memberId);
    }
}
