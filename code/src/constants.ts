import sqlite3 = require("sqlite3");

export const OPEN_READONLY: number = sqlite3.OPEN_READONLY;       // Open database in read-only mode
export const OPEN_READWRITE: number = sqlite3.OPEN_READWRITE;    // Open database for reading and writing
export const OPEN_CREATE: number = sqlite3.OPEN_CREATE;          // Create database file if it doesn't exist
export const OPEN_FULLMUTEX: number = sqlite3.OPEN_FULLMUTEX;   // Serialized threading mode (one connection at a time)
export const OPEN_SHAREDCACHE: number = sqlite3.OPEN_SHAREDCACHE; // Enable shared-cache mode for better concurrency
export const OPEN_PRIVATECACHE: number = sqlite3.OPEN_PRIVATECACHE; // Use private cache for this connection
export const OPEN_URI: number = sqlite3.OPEN_URI;                // Enable URI filename interpretation

export const SQL_CREATE_TABLE = "CREATE TABLE";
export const SQL_IF_NOT_EXISTS = "IF NOT EXISTS";
export const SQL_PRIMARY_KEY = "PRIMARY KEY";
export const SQL_AUTOINCREMENT = "AUTOINCREMENT";
export const SQL_NOT_NULL = "NOT NULL";
export const SQL_NULL = "NULL";
export const SQL_UNIQUE = "UNIQUE";
export const SQL_DEFAULT = "DEFAULT";
export const SQL_CHECK = "CHECK";
export const SQL_FOREIGN_KEY = "FOREIGN KEY";
export const SQL_REFERENCES = "REFERENCES";
export const SQL_CONSTRAINT = "CONSTRAINT";

export const SQL_INTEGER = "INTEGER";
export const SQL_TEXT = "TEXT";
export const SQL_REAL = "REAL";
export const SQL_BLOB = "BLOB";

// Additional constants
export const SQL_NUMERIC = "NUMERIC";
export const SQL_BOOLEAN = "BOOLEAN";
export const SQL_DATE = "DATE";
export const SQL_TIME = "TIME";
export const SQL_ASC = "ASC";
export const SQL_DESC = "DESC";
export const SQL_COLLATE = "COLLATE";
export const SQL_ON_DELETE = "ON DELETE";
export const SQL_ON_UPDATE = "ON UPDATE";
export const SQL_DEFERRABLE = "DEFERRABLE";
export const SQL_DEFERRED = "DEFERRED";
export const SQL_WITHOUT_ROWID = "WITHOUT ROWID";

// More constants
export const SQL_CASCADE = "CASCADE";
export const SQL_RESTRICT = "RESTRICT";
export const SQL_SET_NULL = "SET NULL";
export const SQL_SET_DEFAULT = "SET DEFAULT";
export const SQL_MATCH = "MATCH";
export const SQL_INITIALLY_DEFERRED = "INITIALLY DEFERRED";
export const SQL_INITIALLY_IMMEDIATE = "INITIALLY IMMEDIATE";