// https://stackoverflow.com/a/55718334/26591602

import { User } from "database/models/user";
import { QueryOptions as OriginalQueryOptions } from "sequelize";

declare module "sequelize" {
  interface QueryOptions extends OriginalQueryOptions {
    ignoreDuplicates?: boolean;
  }
}

declare module "express-serve-static-core" {
  interface Request {
    user?: User;
    isSelfUpdate?: boolean;
  }
}

declare module "pdfjs-dist/legacy/build/pdf.js" {
  export * from "pdfjs-dist/types/src/pdf";
}

export { };
