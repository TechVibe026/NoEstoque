package br.com.techvibe.noestoque.auth;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MembershipRepository extends JpaRepository<Membership, Long> {
    List<Membership> findByUserIdAndActiveTrueOrderById(Long userId);
}
