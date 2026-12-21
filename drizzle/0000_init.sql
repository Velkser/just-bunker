CREATE TABLE "rooms" (
	"code" text PRIMARY KEY NOT NULL,
	"version" integer DEFAULT 0 NOT NULL,
	"state" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "seats" (
	"room_code" text NOT NULL,
	"seat_id" text NOT NULL,
	"token_hash" text NOT NULL,
	CONSTRAINT "seats_room_code_seat_id_pk" PRIMARY KEY("room_code","seat_id"),
	CONSTRAINT "seats_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
ALTER TABLE "seats" ADD CONSTRAINT "seats_room_code_rooms_code_fk" FOREIGN KEY ("room_code") REFERENCES "public"."rooms"("code") ON DELETE cascade ON UPDATE no action;