-- Fail on ambiguous existing identities rather than silently merge accounts.
UPDATE users SET email = lower(trim(email));
ALTER TABLE users ADD COLUMN credential_version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE users ADD CONSTRAINT chk_users_email_normalized CHECK (email = lower(trim(email)));
ALTER TABLE organization_members ADD COLUMN active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE organization_members ADD CONSTRAINT chk_members_role CHECK (role IN ('OWNER', 'MANAGER', 'EMPLOYEE'));
INSERT INTO roles (name) VALUES ('MANAGER');
CREATE TABLE password_reset_tokens (
    token_hash VARCHAR(64) PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_password_reset_user ON password_reset_tokens(user_id);
