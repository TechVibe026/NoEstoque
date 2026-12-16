package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.auth.SessionIdentity;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/organizations/{org}")
class CatalogController {
    private final CatalogService service;

    CatalogController(CatalogService service) { this.service = service; }

    @GetMapping("/units")
    List<Product.Unit> units(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org) {
        return service.units(actor, org);
    }

    @GetMapping("/categories")
    List<Product.Category> categories(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org) {
        return service.categories(actor, org);
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    Product.Category category(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org,
                              @Valid @RequestBody Product.CategoryInput body) {
        return service.createCategory(actor, org, body.name().strip());
    }

    @GetMapping("/products")
    List<Product> list(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org,
                       @RequestParam(defaultValue = "") String q, @RequestParam(required = false) Boolean active) {
        return service.list(actor, org, q, active);
    }

    @GetMapping("/products/{id}")
    Product detail(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org, @PathVariable long id) {
        return service.detail(actor, org, id);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    Product create(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org,
                   @Valid @RequestBody Product.Input body) {
        return service.create(actor, org, body);
    }

    @PutMapping("/products/{id}")
    Product edit(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org, @PathVariable long id,
                 @Valid @RequestBody Product.Input body) {
        return service.edit(actor, org, id, body);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deactivate(@AuthenticationPrincipal SessionIdentity actor, @PathVariable long org, @PathVariable long id) {
        service.deactivate(actor, org, id);
    }
}
