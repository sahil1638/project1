# Database Backup & Restore Guide

This document outlines the backup, disaster recovery, and restore readiness procedures for the **Label B2B Platform** backed by Supabase.

---

## 1. Automated Backups (Supabase Managed)

Supabase automatically manages database backups at the physical and logical layers:
- **Daily Backups**: Automated logical backups are taken daily by Supabase.
- **Point-in-Time Recovery (PITR)**: If enabled on the Supabase Pro tier, physical database backups are continuously streamed, allowing recovery down to the second.
- **Retention**: Automated backups are retained for 7 days (Free tier) or 30 days (Pro tier).

---

## 2. Manual Backup Execution (pg_dump)

To execute logical backups manually (e.g., before applying significant migrations or custom schema transformations):

### Prerequisites
1. Install PostgreSQL client utilities locally.
2. Obtain the Database connection string from the Supabase dashboard (**Project Settings -> Database**).

### Commands

**Backup Schema & Data (excluding extensions and system configurations):**
```bash
pg_dump -h db.dwpiqygwmzckiicnuots.supabase.co -U postgres -d postgres -F c -f label_b2b_backup_$(date +%F).dump
```

**Backup Schema Only (DDL):**
```bash
pg_dump -h db.dwpiqygwmzckiicnuots.supabase.co -U postgres -d postgres -s -f label_b2b_schema_$(date +%F).sql
```

**Backup Specific Tables (e.g. Master parameters & Catalog data):**
```bash
pg_dump -h db.dwpiqygwmzckiicnuots.supabase.co -U postgres -d postgres -t profiles -t products -t paper_types -t paper_colors -t label_sizes -t core_sizes -t ups_masters -F c -f b2b_masters_backup.dump
```

---

## 3. Database Restore Procedures

> [!WARNING]
> Restoring a database from a backup will overwrite existing records. It is highly recommended to perform a test restore on a separate **Staging** environment first.

### Logical Restore (Custom Format `.dump`)

1. **Verify Connection details**: Ensure connection strings map to the correct target environment.
2. **Execute pg_restore**:
```bash
pg_restore -h db.dwpiqygwmzckiicnuots.supabase.co -U postgres -d postgres --clean --no-owner --no-privileges label_b2b_backup_XXXX-XX-XX.dump
```

### SQL Script Restore (Text Format `.sql`)

If restoring from an SQL script, run it via the `psql` command-line utility or copy the contents directly into the **Supabase SQL Editor**:
```bash
psql -h db.dwpiqygwmzckiicnuots.supabase.co -U postgres -d postgres -f label_b2b_schema_XXXX-XX-XX.sql
```

---

## 4. Disaster Recovery & Validation Checklist

In the event of database corruption or primary service outages:
1. **Locate Latest Backup**: Fetch the most recent daily backup from the Supabase Dashboard, or use the local logical `.dump` file.
2. **Provision Target Environment**: Setup a clean secondary Supabase project.
3. **Run Restorations**: Apply schema DDL first, followed by logical data tables.
4. **Validation Test**: Run the automated test suite against the restored database to confirm RLS policies, triggers, and indices function correctly:
   ```bash
   npx vitest run
   ```
5. **DNS/Environment Variable Switch**: Point the Vercel hosting target variables (`NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`) to the restored database connection.
