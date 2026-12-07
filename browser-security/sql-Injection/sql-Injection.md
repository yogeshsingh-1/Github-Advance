# Sanatize data using zod or joi library

# SQL Injection and How to Prevent It

## 1. What is SQL Injection?

SQL Injection (SQLi) is a security vulnerability that occurs when untrusted input is interpreted as part of a SQL command instead of being treated as data.

An attacker may exploit it to read, modify, or delete data, bypass authentication, or access information belonging to another tenant. The impact depends on the database permissions and application design.

## 2. Vulnerable code (Node.js + PostgreSQL)

```typescript
const email = req.body.email;
const query = `SELECT * FROM "Users" WHERE "Email" = '${email}'`;
const result = await pool.query(query);
```

The problem is that user input is directly concatenated into the SQL statement. A specially crafted input can change the meaning of the query. Even an ordinary name containing an apostrophe, such as `O'Connor`, can break incorrectly constructed SQL.

## 3. How to prevent SQL Injection

### 3.1 Use parameterized queries (node-postgres)

```typescript
const result = await pool.query(
  'SELECT "UserId", "Email" FROM "Users" WHERE "Email" = $1',
  [req.body.email],
);
```

The SQL structure and input values are passed separately. The input is treated as data, not executable SQL.

### 3.2 Use Sequelize bind parameters or replacements

**Bind parameters (preferred for raw PostgreSQL queries):**

```typescript
const users = await sequelize.query(
  'SELECT "UserId", "Email" FROM "Users" WHERE "Email" = $email',
  {
    bind: { email: req.body.email },
    type: QueryTypes.SELECT,
  },
);
```

**Named replacements:**

```typescript
const users = await sequelize.query(
  'SELECT "UserId", "Email" FROM "Users" WHERE "Email" = :email',
  {
    replacements: { email: req.body.email },
    type: QueryTypes.SELECT,
  },
);
```

Sequelize escapes replacements before inserting them into the SQL text. Bind parameters are sent separately to the database. Both can safely handle values when used correctly.

### 3.3 Use ORM methods

```typescript
const user = await User.findOne({
  attributes: ['UserId', 'Email'],
  where: { Email: req.body.email },
});
```

ORM methods generally handle value escaping or parameterization for you. However, interpolating user input into raw SQL or `Sequelize.literal()` can reintroduce SQL injection.

### 3.4 Validate input using Zod

```typescript
import { z } from 'zod';

const schema = z.object({
  email: z.string().email().max(254),
});

const result = schema.safeParse(req.body);
if (!result.success) {
  return res.status(400).json({ message: 'Invalid input' });
}

const { email } = result.data;
```

Validation is an additional defense. It does not replace parameterized queries.

### 3.5 Secure dynamic table names, column names, and schema names

SQL parameters are intended for values, not SQL identifiers or keywords. This matters particularly in multi-tenant ERP applications.

```typescript
const allowedColumns = new Set(['Name', 'CreatedAt']);
const sortBy = req.query.sortBy;

if (typeof sortBy !== 'string' || !allowedColumns.has(sortBy)) {
  return res.status(400).json({ message: 'Invalid sort column' });
}

const users = await sequelize.query(
  `SELECT "UserId", "Name" FROM "Users" ORDER BY "${sortBy}"`,
  { type: QueryTypes.SELECT },
);
```

For tenant schemas, obtain the schema name from trusted server-side tenant metadata after verifying the user's access. Validate its expected format and safely quote identifiers. Never trust a schema name supplied directly through a request header.

Example for a system using numeric schema names such as `10081_108434`:

```typescript
// schemaName must come from authorized server-side tenant context.
if (!/^\d+_\d+$/.test(schemaName) || schemaName.length > 63) {
  throw new Error('Invalid tenant schema');
}

const users = await sequelize.query(
  `SELECT "UserId", "Email"
   FROM "${schemaName}"."Users"
   WHERE "Email" = $email`,
  {
    bind: { email },
    type: QueryTypes.SELECT,
  },
);
```

The schema pattern is illustrative and must match your actual naming convention. Format validation alone does not establish tenant authorization.

### 3.6 Apply least privilege

- Use a dedicated application database role, not a PostgreSQL superuser.
- Grant only required permissions.
- Keep migration privileges separate from runtime privileges where practical.
- Enforce tenant isolation and authorization independently of SQL injection prevention.

### 3.7 Handle errors securely

Return generic errors to clients and keep technical details in protected server logs. Avoid exposing SQL statements, database credentials, sensitive parameters, or stack traces.

## 4. Types of SQL Injection

| Type | Description |
| --- | --- |
| In-band | Information is returned through the application's normal response channel. |
| Error-based | Database error messages reveal information. |
| Union-based | Manipulated SQL combines results from different queries. |
| Blind (Boolean-based) | Information is inferred from differences in application responses. |
| Blind (Time-based) | Information is inferred from response timing. |
| Second-order | Previously stored untrusted data is later used unsafely in another SQL statement. |
| Out-of-band | Information is transferred through a separate channel, where supported. |

## 5. Common misconceptions

| Approach | Does it prevent SQL injection? |
| --- | --- |
| Parameterized values | Yes, for the values parameterized correctly. |
| ORM methods | Generally, when used safely. |
| Input validation alone | No. |
| JWT authentication | No. |
| Password hashing | No. It protects stored passwords, not SQL construction. |
| Manually removing quotes | No. It is unreliable and can corrupt legitimate input. |
| HTTPS | No. It protects data in transit. |

## 6. Security testing checklist

- Test legitimate inputs containing apostrophes and other special characters.
- Verify invalid inputs return appropriate validation errors.
- Review all raw queries for interpolated untrusted values.
- Check dynamic identifiers against an allowlist or a trusted naming policy.
- Verify one tenant cannot access another tenant's records.
- Check that previously stored input remains parameterized when reused.
- Confirm database errors are not exposed to clients.
- Run security tests only against systems you own or are authorized to test.

## 7. Final takeaway

**Never build SQL commands by concatenating untrusted input.** Use parameterized queries for values, trusted allowlists for identifiers, input validation, least-privilege database access, and proper authorization.

## References

- [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [Node-postgres: Queries](https://node-postgres.com/features/queries)
- [Sequelize v6: Raw Queries](https://sequelize.org/docs/v6/core-concepts/raw-queries/)
