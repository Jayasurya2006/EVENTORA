-- Run once as the PostgreSQL superuser (e.g. in pgAdmin's Query Tool or "SQL Shell (psql)").
-- 1) Replace CHANGE_ME with a password of your own, and use the same one in backend/.env.
CREATE ROLE eventora WITH LOGIN PASSWORD 'CHANGE_ME' CREATEDB;
CREATE DATABASE eventora_dev OWNER eventora;
CREATE DATABASE eventora_test OWNER eventora;
