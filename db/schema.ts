import {sqliteTable,text,integer} from "drizzle-orm/sqlite-core"
export const spaces=sqliteTable("spaces",{owner:text("owner").primaryKey(),rev:integer("rev").notNull(),body:text("body").notNull()})
