class Sqlite3Exception extends Error {
    constructor(error : Error) {
        super(error.message);
    }
}