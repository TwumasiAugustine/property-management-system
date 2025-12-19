# Security Configuration

This document outlines the security measures implemented in the backend application.

## ✅ Implemented Security Measures

### 1. Authentication & Authorization
- **JWT Token-based authentication** with configurable expiration
- **Refresh tokens** for extended sessions
- **Role-based access control** (RBAC) via `requireRole()` middleware
- **Password hashing** using bcrypt with 12 salt rounds
- **Minimum JWT secret length** validation (32 characters in production)

### 2. Security Headers (Helmet)
- **Content Security Policy (CSP)** configured
- **HTTP Strict Transport Security (HSTS)** - 1 year max-age with subdomains
- **X-Frame-Options** set to DENY (clickjacking protection)
- **X-Content-Type-Options** noSniff enabled
- **X-XSS-Protection** enabled
- **Referrer-Policy** set to strict-origin-when-cross-origin

### 3. Rate Limiting
- **General API rate limit**: 100 requests per 15 minutes per IP
- **Auth endpoints rate limit**: 5 attempts per 15 minutes per IP
- Successful authentication attempts not counted against limit
- Custom rate limit handlers with logging

### 4. CORS Configuration
- **Whitelist-based origin validation**
- Configurable via `ALLOWED_ORIGINS` environment variable
- Credentials support enabled
- Blocked origins are logged
- Pre-flight request caching (24 hours)

### 5. Request Protection
- **HTTP Parameter Pollution (HPP)** protection
- **Body size limits** - 5MB for JSON and URL-encoded data
- **Request compression** for performance

### 6. File Upload Security
- **File type validation** (whitelist approach)
- **File size limits**: 5MB for images, 10MB for documents
- **Memory storage** (no disk writes until processed)
- **MIME type checking**
- Rejected uploads are logged

### 7. Database Security
- **Parameterized queries** via Prisma ORM (SQL injection prevention)
- **Connection pooling** with error handling
- **Query logging** in development mode
- **Database errors** sanitized before client response

### 8. Error Handling
- **Centralized error handler**
- **Stack traces** only in development
- **Sensitive data** sanitized from error responses
- All errors logged with context

### 9. Logging & Monitoring
- **Structured logging** with timestamps
- **Security events** logged (failed auth, rate limits, invalid uploads)
- **Sensitive data redaction** (passwords, tokens, secrets)
- **Color-coded** log levels for easy monitoring

### 10. Environment Validation
- **Required variables** checked on startup
- **Weak secrets** detected in production
- **Configuration warnings** for missing recommended variables
- Application fails fast if critical config missing

### 11. Additional Protections
- **Trust proxy** configuration for proper IP detection behind load balancers
- **Token verification** with expiration and signature validation
- **Cryptographically secure** random token generation
- **Optional authentication** routes for public/private hybrid endpoints

## 🔐 Environment Variables Security Checklist

### Required
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Minimum 32 characters, cryptographically random

### Recommended
- `JWT_REFRESH_SECRET` - Separate secret for refresh tokens
- `ALLOWED_ORIGINS` - Comma-separated list of allowed origins
- `NODE_ENV` - Set to 'production' in production
- `APP_HOST` and `APP_PORT` - Server binding configuration

### Best Practices
1. **Never commit** `.env` files to version control
2. **Use different secrets** for development and production
3. **Rotate secrets** regularly (at least annually)
4. **Generate secrets** using cryptographically secure methods:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
5. **Use environment variable management** tools (e.g., AWS Secrets Manager, HashiCorp Vault)

## 🚨 Security Warnings

### Development Mode
- Stack traces exposed in error responses
- Detailed logging enabled
- Some validations relaxed

### Production Mode
- Ensure `NODE_ENV=production`
- Use strong, unique secrets (minimum 32 characters)
- Configure HTTPS/TLS at reverse proxy level
- Enable monitoring and alerting
- Regular security updates for dependencies

## 🔧 Recommended Additional Measures

1. **HTTPS/TLS**: Configure at reverse proxy (nginx, Cloudflare, AWS ALB)
2. **API Documentation**: Keep Swagger/OpenAPI docs behind authentication
3. **Dependency Scanning**: Run `npm audit` regularly
4. **Container Security**: Use non-root user in Docker
5. **Network Security**: Firewall rules, VPC configuration
6. **Backup Strategy**: Encrypted database backups
7. **Incident Response**: Logging aggregation (ELK, Datadog, etc.)
8. **2FA/MFA**: For administrative accounts
9. **Session Management**: Implement session invalidation
10. **Input Validation**: Use Zod schemas for all inputs

## 📚 Security Testing

### Manual Testing
- Test rate limiting with multiple requests
- Attempt SQL injection on inputs
- Try file uploads with invalid types
- Test CORS with unauthorized origins
- Verify JWT expiration handling

### Automated Testing
```bash
npm audit                    # Check for vulnerable dependencies
npm run test                 # Run security-focused unit tests
```

### Penetration Testing
Consider professional penetration testing before production deployment.

## 📞 Reporting Security Issues

If you discover a security vulnerability, please email security@yourcompany.com instead of using the public issue tracker.

## 📝 Compliance

This configuration helps meet requirements for:
- OWASP Top 10 protection
- GDPR data protection
- PCI DSS (if handling payments)
- SOC 2 compliance

---

Last updated: December 19, 2025
