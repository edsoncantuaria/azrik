PRAGMA foreign_keys = ON;

-- Capacidade de lugares por horário de reserva (por estabelecimento).
ALTER TABLE establishments ADD COLUMN reservation_capacity INTEGER NOT NULL DEFAULT 20;

CREATE TABLE reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  establishment_id INTEGER NOT NULL REFERENCES establishments(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  party_size INTEGER NOT NULL CHECK (party_size BETWEEN 1 AND 30),
  slot_date TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('confirmada', 'espera', 'cancelada', 'sentada')),
  note TEXT,
  public_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_reservations_est_slot ON reservations(establishment_id, slot_date, slot_time, status);
CREATE INDEX idx_reservations_est_created ON reservations(establishment_id, created_at);

-- Registro das mensagens de WhatsApp. Sem credencial real, o envio é
-- simulado e fica gravado aqui com status 'simulada' (nunca 'enviada').
CREATE TABLE reservation_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  establishment_id INTEGER NOT NULL REFERENCES establishments(id) ON DELETE CASCADE,
  reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL,
  channel TEXT NOT NULL DEFAULT 'whatsapp',
  kind TEXT NOT NULL CHECK (kind IN ('confirmacao', 'espera', 'promocao', 'lembrete', 'cancelamento', 'atendimento')),
  phone TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'simulada' CHECK (status IN ('simulada')),
  created_at TEXT NOT NULL
);
CREATE INDEX idx_reservation_messages_est ON reservation_messages(establishment_id, created_at);
