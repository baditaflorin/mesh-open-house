import { MeshNameInput, useNamedPeer, useSharedRsvp } from "@baditaflorin/mesh-common";
import type { MeshConfig, YRoom } from "@baditaflorin/mesh-common";

type Props = { room: YRoom | null; config: MeshConfig };
const WORDS = { yes: "Yes", maybe: "Maybe", no: "No" } as const;

export function Feature({ room, config }: Props) {
  const rsvp = useSharedRsvp(room, "open-house:rsvp");
  const named = useNamedPeer(config, room);
  const who = (peerId: string) => {
    const name = named.nameOf(peerId)?.trim();
    if (peerId === room?.peerId) return name ? `${name} (you)` : "You";
    return name || "A guest";
  };
  return (
    <main className="sheet">
      <header>
        <h1>Open house</h1>
        <p>Will you make it? Everyone in this room sees who is coming.</p>
        {!room && <p className="note">Connecting…</p>}
      </header>
      <section aria-label="Your answer">
        <MeshNameInput
          label="Your name"
          value={named.name}
          onChange={named.setName}
          maxLength={32}
        />
        <div className="answers">
          {(["yes", "maybe", "no"] as const).map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={rsvp.mine?.status === status}
              disabled={!room}
              onClick={() => rsvp.set(status)}
            >
              <strong>{rsvp.counts[status]}</strong> {WORDS[status]}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>{rsvp.entries.length ? "Answers" : "No answers yet"}</h2>
        <ul className="guests" aria-label="Guest answers">
          {rsvp.entries.map((entry) => (
            <li key={entry.peerId}>
              <span>{who(entry.peerId)}</span>
              <span className="note">{WORDS[entry.status]}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
