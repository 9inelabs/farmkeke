/** A texted code is kept only as SHA-256 of "<phone>:<code>". */
export declare function codeHash(code: string, phone: string): Promise<string>;
