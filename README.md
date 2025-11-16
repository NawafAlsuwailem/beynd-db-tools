# @beynd/db-tools

`@beynd/db-tools` is the official Beynd CLI for generating Liquibase migration files for Spring Boot microservices.

It generates:
- Liquibase formatted SQL files
- Proper changeset headers
- Consistent timestamped filenames
- Correct Liquibase context values

It does **not** modify directories or `changelog-master.xml`.

---

## 📁 Required Project Structure

Liquibase files must follow Spring Boot’s standard layout:

```
src/main/resources/db/changelog/
├── changes/
└── changelog-master.xml
```

Your `changelog-master.xml` must include:

```xml
<includeAll 
    path="db/changelog/changes" 
    relativeToChangelogFile="false" />
```

Liquibase will automatically execute all SQL files inside `changes/`.

---

## 📦 Installation

Add to your `package.json`:

```json
{
  "devDependencies": {
    "@beynd/db-tools": "^1.0.0"
  }
}
```

Install:

```bash
npm install
```

Ensure `.npmrc` points to your Nexus registry:

```ini
@beynd:registry=http://localhost:8081/repository/npm-internal/
always-auth=true
```

---

## 🚀 Generate a Migration File

Run:

```bash
beynddb generate -m "create audit table" --context dev
```

Creates:

```
src/main/resources/db/changelog/changes/20251117-1820-create-audit-table.sql
```

Contents:

```sql
-- Liquibase formatted SQL
-- changeset beynder:20251117-1820-create-audit-table context:dev

-- Write your SQL here
```

---

## 🧪 Verify Installation

```bash
npx beynddb --help
```

---

## 📝 Notes

- CLI **only** generates migration files
- It never edits the master changelog
- Directory structure must already exist

Internal Beynd Platform Tool — not for external distribution.
