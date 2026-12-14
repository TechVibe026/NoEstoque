package br.com.techvibe.noestoque.auth;

import org.springframework.data.jpa.repository.*;

public interface ResetTokenRepository extends JpaRepository<ResetToken, String> {
    @Modifying
    @Query("delete from ResetToken t where t.userId = :userId")
    void deleteForUser(Long userId);
}
