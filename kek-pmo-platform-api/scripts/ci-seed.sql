-- Synthetic-only fixture data for ephemeral CI.
INSERT INTO pmo.tenants (id,code,name) VALUES
('11111111-1111-4111-8111-111111111111','CI-TENANT-A','CI Synthetic Tenant A'),
('22222222-2222-4222-8222-222222222222','CI-TENANT-B','CI Synthetic Tenant B');

INSERT INTO pmo.app_users (id,oidc_issuer,oidc_subject,display_name,email_verified) VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','https://ci-identity.example.test/','ci-user-a','CI Synthetic User A',true),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','https://ci-identity.example.test/','ci-user-b','CI Synthetic User B',true);

INSERT INTO pmo.tenant_memberships (id,tenant_id,user_id,role,status) VALUES
('a1111111-1111-4111-8111-111111111111','11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','viewer','active'),
('b2222222-2222-4222-8222-222222222222','22222222-2222-4222-8222-222222222222','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','viewer','active');

INSERT INTO pmo.projects (id,tenant_id,code,name) VALUES
('aaaa1111-1111-4111-8111-111111111111','11111111-1111-4111-8111-111111111111','CI-PROJECT-A','Synthetic Project A'),
('bbbb2222-2222-4222-8222-222222222222','22222222-2222-4222-8222-222222222222','CI-PROJECT-B','Synthetic Project B');

INSERT INTO pmo.work_packages (id,tenant_id,project_id,code,title,status,progress_percent) VALUES
('aaaa3333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111','aaaa1111-1111-4111-8111-111111111111','CI-WP-A','Synthetic WP A','not_started',0),
('bbbb4444-4444-4444-8444-444444444444','22222222-2222-4222-8222-222222222222','bbbb2222-2222-4222-8222-222222222222','CI-WP-B','Synthetic WP B','not_started',0);
