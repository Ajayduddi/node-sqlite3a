export interface index_definition {
    index_name: string;
    columns: string | string[];
}

export interface sorting_definition {
    sort: "ASC" | "DESC";
    column: string ;
}

export interface pagination_definition {
    cursor: string;
    limit: number;
 }