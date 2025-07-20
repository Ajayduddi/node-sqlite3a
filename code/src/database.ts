// Import sqlite3 using require for CommonJS compatibility
import sqlite3 = require("sqlite3");
import { index_definition, pagination_definition, sorting_definition } from "./uitls";

// Sets the execution mode to verbose
const sqlite = sqlite3.verbose();

// Create a new database instance
let dbInstance: sqlite3.Database | null = null;

export const database = (
  filename: string,
  mode?: number | undefined,
  callback?: ((err: Error | null) => void) | undefined
) => {
  if (!dbInstance) {
    dbInstance = new sqlite.Database(
      filename,
      mode ?? sqlite3.OPEN_URI,
      callback
    );
  }
  return dbInstance;
};

// Add a cleanup method to close the connection
export const closeDatabase = (callback?: (err: Error | null) => void) => {
  if (dbInstance) {
    dbInstance.close(callback);
    dbInstance = null;
  }
};

/** 
 * Model / Schema class for managing database
 * this class provides methods to create tables, insert, update, delete and run custom SQL queries.
 * also provides methods to create indexes on the table.
 */
export class Model {
  private readonly name: string | undefined;
  private readonly fields: string[] | undefined;
  private readonly findById_stmt: sqlite3.Statement | undefined;
  private readonly findAll_stmt: sqlite3.Statement | undefined;

  constructor(name: string, schema: JSON, index?: index_definition | null) {
    console.log("constructor");
    let { column_definition, fields } = this.createTableSql(schema);
    let query = `CREATE TABLE IF NOT EXISTS ${name} (${column_definition})`;
    console.log(query);

    try {
      // Create the table if it does not exist
      dbInstance?.exec(query, (err) => {
        if (err) {
          console.error(`Error while creating table ${name}:`, err.message);
          return;
        }
        console.log(`Table ${name} created successfully.`);
      });

      // Initialize readonly properties
      this.name = name;
      this.fields = fields;

      // Initialize the prepared statement
      const stmt = dbInstance?.prepare(`SELECT * FROM ${name} WHERE id = ?`);
      const stmt2 = dbInstance?.prepare(`SELECT * FROM ${name} LIMIT 10`);
      if (!stmt || !stmt2) {
        console.log("Failed to prepare statement");
      }
      this.findById_stmt = stmt;
      this.findAll_stmt = stmt2;

      // Create indexes if provided
      index != null ? this.createIndex(index?.index_name, index?.columns) : null;
    } catch (error) {
      console.error(`Error :`, (error as Error)?.message);
    }
  }

  // create a index on one or more columns of table
  public createIndex(index_name: string, column: string | string[]): void {
    console.log("createIndex");
    const columns = column instanceof Array ? column.join(",") : column;
    const query = `CREATE INDEX IF NOT EXISTS ${index_name} on ${this.name} (${columns})`;
    console.log(query);

    try {
      // Execute the index creation query
      dbInstance?.exec(query, (err) => {
        if (err) {
          console.log("Error while creating index:", err.message);
          return;
        }
        console.log("Index Created SuccessFully");
      });
    } catch (error) {
      console.log("Error:", (error as Error)?.message);
    }
  }

  // get all data from the table
  public find( search: JSON | string = "", sorting: sorting_definition | null = null, pagination: pagination_definition | null = null, fun: Function ): void {
    try {

      if (!search && !sorting && !pagination) {
        this.findAll_stmt?.all(fun);
        return;
      }

      const { query, values } = this.buildQuery(search, sorting, pagination);
      console.log(query);
      dbInstance?.all(query, values.length ? values : fun, values.length ? fun : undefined);
    } catch (error) {
      const err = error as Error;
      console.log(err.message);
      throw new Error(`Something went wrong with the database : ${err.message}`);
    }
  }

  // find data from the table using id
  public findById(id: number, fun: Function): void {
    console.log("find data by id");

    try {
      this.findById_stmt?.get(id, fun);
    } catch (error) {
      const err = error as Error;
      console.log(err.message);
      throw new Error(
        `Something went wrong with the database : ${err.message}`
      );
    }
  }

  // find only one row of  data from the table
  public findOne(search: JSON | string = "", fun: Function): void {
    try {
      const { query, values } = this.buildQuery(search, null, null);
      console.log(query);
      dbInstance?.get(query, values, fun);
    } catch (error) {
      const err = error as Error;
      console.log(err.message);
      throw new Error(
        `Something went wrong with the database : ${err.message}`
      );
    }
  }

  // Insert data into the table
  // data should be a JSON object with key-value pairs matching the table schema
  public create(data: JSON, fun: Function): void {
    console.log("insert data");
    // Generate complete SQL and values from the helper
    const { query, values } = this.insertSql(data);
    console.log(query);

    try {
      dbInstance?.run(query, values, fun);
    } catch (error) {
      const err = error as Error;
      console.log(err.message);
      throw new Error(
        `Something went wrong with the database : ${err.message}`
      );
    }
  }

  // Update data in the table
  // data should be a JSON object with key-value pairs matching the table schema
  public update(data: JSON, id: number, fun: Function): void {
    console.log("update data");
    // Generate complete SQL query and values from helper (including id)
    const { query, values } = this.updateSql(data, id);
    console.log(query);

    try {
      dbInstance?.run(query, values, fun);
    } catch (error) {
      const err = error as Error;
      console.log(err.message);
      throw new Error(
        `Something went wrong with the database : ${err.message}`
      );
    }
  }

  // Delete data from the table
  public delete(id: number, fun: Function): void {
    console.log("delete data");
    const query = `DELETE FROM ${this.name} WHERE id = ?`;
    console.log(query);

    try {
      dbInstance?.run(query, id, fun);
    } catch (error) {
      const err = error as Error;
      console.log(err.message);
      throw new Error(
        `Something went wrong with the database : ${err.message}`
      );
    }
  }

  //Run custom SQL query
  public run(sql: string, fun: Function): void {
    try {
      console.log(sql);
      dbInstance?.run(sql, fun);
    } catch (error) {
      const err = error as Error;
      console.log(err.message);
      throw new Error(
        `Something went wrong with the database : ${err.message}`
      );
    }
  }

  private createTableSql(schema: JSON): { column_definition: string; fields: string[] } {
    let sql: string = "";
    let fields: string[] = [];

    // Iterate over the schema to build the SQL column definitions
    for (let [key, value] of Object.entries(schema)) {
      const columnDefinition = Object.values(value).join(" ");
      sql += `${key} ${columnDefinition}, `;
      fields.push(key);
    }

    // Remove trailing commas
    sql = sql.trim().replace(/,$/, "");

    return { column_definition: sql, fields };
  }

  private buildQuery(search: JSON | string, sorting: sorting_definition | null, pagination: pagination_definition | null): { query: string, values: any[] } {
    const parts: string[] = [`SELECT * FROM ${this.name}`];
    let values: any[] = [];

    // Handle WHERE conditions
    const whereConditions: string[] = [];

    if (search) {
      const searchConditions = typeof search === "object" ?
        Object.keys(search).map((key) => `${key} LIKE ?`).join(" AND ") :
        this.fields?.map((field) => `${field} LIKE ?`).join(" OR");
      whereConditions.push(`(${searchConditions})`);
      values = typeof search === "object" ?
        Object.values(search).map((val) => `%${val}%`) :
        this.fields?.map(() => `%${search}%`) || [];
    }

    if (pagination) {
      whereConditions.push(`id > ${pagination.cursor || 0}`);
    }

    if (whereConditions.length > 0) {
      parts.push(`WHERE ${whereConditions.join(" AND ")}`);
    }

    // Handle sorting
    if (sorting) {
      parts.push(`ORDER BY ${sorting.column} ${sorting.sort}`);
    }

    // Handle pagination limit
    parts.push(`LIMIT ${pagination?.limit || 10}`);

    return {
      query: parts.join(" "),
      values
    };
  }

  // Helper to sanitize SQL identifiers (table and column names)
  private sanitizeIdentifier(identifier: string): string {
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(identifier)) {
      return identifier;
    }
    throw new Error(`Invalid identifier: ${identifier}`);
  }

  // Generate SQL query and values for INSERT statement
  private insertSql(data: JSON): { query: string; values: any[] } {
    // Sanitize field name
    const feilds = Object.keys(data).map((key) => this.sanitizeIdentifier(key)).join(", ");
    const placeholders = Object.keys(data).map(() => "?").join(", ");
    const query = `INSERT INTO ${this.name} (${feilds}) VALUES (${placeholders})`;
    return { query, values: Object.values(data) };
  }

  // Generate SQL query and values for UPDATE statement including the id condition
  private updateSql(data: JSON, id: number): { query: string; values: any[] } {
    // Sanitize field names
    const keys = Object.keys(data).map((key) => `${this.sanitizeIdentifier(key)} = ?`).join(", ");
    const query = `UPDATE ${this.name} SET ${keys} WHERE id = ?`;
    return { query, values: [...Object.values(data), id] };
  }
}

