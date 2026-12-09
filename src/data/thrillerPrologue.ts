export type PrologueBlock =
  | { type: "paragraph"; text: string }
  | { type: "alert"; text: string }
  | { type: "divider" }
  | { type: "dispatch"; lines: string[] }
  | { type: "closing"; text: string };

export const thrillerPrologueMeta = {
  workTitle: "Original Thriller Novel",
  chapterLabel: "PROLOGUE",
  chapterTitle: "Before the Silence",
  readTime: "~4 min read",
  epigraph:
    "“We built New Hyderabad to protect its people. We never asked who would protect the people from New Hyderabad.”",
  epigraphSource: "The Security Doctrine of New Hyderabad, 2056 Edition",
  dateline: "New Hyderabad, 12:27 a.m.",
  colophon: "More chapters in progress · Full manuscript underway",
} as const;

/* PASTE FULL 3-PAGE PROLOGUE HERE */
export const PROLOGUE_RAW_TEXT = `The security administrator looked through the glass one final time. Beyond it lay the city he had spent twelve years protecting.

Beyond the glass, New Hyderabad stretched beneath him - a lattice of towers, transit lines and artificial islands shining beneath the moon. Autonomous traffic moved in perfect streams between districts. Security drones hovered above every major intersection.

Nothing entered the city unnoticed.

Nothing left it unnoticed.

For now.

His thumb brushed the silver tie clip over his immaculate black suit. His mother had given it to him the day he became the security administrator.

“Protect them,” she'd tell him, her hands resting on his shoulders.

For twelve years, he had done exactly that.

Until today.

Today, protecting them meant doing the one thing he had sworn never to do.

His chair scraped softly against the floor as he rose and headed for the server room.

Engineers hurried between workstations. Analysts studied walls of glowing data. Technicians argued over diagnostics as alarms blinked silently across their consoles. None of them knew what he was about to do.

And none of them would get the chance to stop him.

At the end of the corridor stood the server room - the heart of what appeared to be the most protected city in the world.

His identification card slid from his pocket and met the scanner. Locks clicked inside the door. The scanner flashed green and the door unlocked. He pushed down the handle and entered the room.

The room was dark, illuminated only by the faint blue and green glow of hundreds of tiny status lights.

Towering server racks stood in perfectly aligned rows, stretching almost to the ceiling, their black metal frames disappearing into the shadows above. Thick bundles of cables ran between them like veins, disappearing into the floor and walls.

A constant, low hum filled the room as cooling systems worked tirelessly to keep the machines alive. Every few seconds, a small light flickered or a quiet mechanical click broke the monotony. It was less like a room full of computers and more like the beating heart of the city itself.

In the corner stood an unassuming yet powerful black rack, separated from the others.

A single blue light blinked steadily on its surface. Inside it was one rack mounted firewall appliance, capable of inspecting billions of network requests every second. From his pocket, he produced a device no larger than his palm. Matte black. No logo. No serial number. No manufacturer's mark. Just one recessed port and a single red indicator beneath the casing.

He stepped closer, then secured the device to the rack…

Almost immediately, his phone blared with an alarming sound displaying a message:

“ORANGE ALERT — UNAUTHORIZED NETWORK ACTIVITY DETECTED.”

He glared at the screen, irritated at being interrupted. The system had already flagged him as the source. There was no point pretending otherwise. Without reading further, he dismissed it. His fingers brushed the silver tie clip, as if reminding himself why he had to do this.

His finger hovered over the button for a moment before pressing it. A faint hum echoed through the room. He nodded once, as though convincing himself it had to be done. Without another word, he left the room secretly.

Once outside into the winter air, he pressed a concealed button on the pocket of his suit.

Somewhere beneath the city, something awakened.

Behind him, the building was swallowed by darkness.

“If only they had not done that…”

The wind stopped. For a few moments the city was silent.

Then - a gunshot shattered the silence.

The administrator staggered. His hand flew instinctively to the silver tie clip.

The silver clip glinted once more beneath the winter moon.

─────── ◇ ─────── ◈ ─────── ◇ ───────

Across New Hyderabad, a handful of selected phones vibrated simultaneously. A message was shown:

COMMAND CENTRE
12:45 A.M.
IT’S TIME.
COME ALONE.
TRUST NO ONE.

Meetings were abandoned. Laboratories emptied. Offices fell silent. Workshops were left behind. And one by one, they disappeared into the streets. After making certain they weren't being watched, they accelerated toward the heart of the city.

THE COMMAND CENTRE`;

const isAllCapsLine = (line: string) => {
  const letters = line.replace(/[^A-Za-z]/g, "");
  return letters.length >= 3 && letters === letters.toUpperCase();
};

export function parsePrologueBlocks(raw: string): PrologueBlock[] {
  const chunks = raw
    .trim()
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  return chunks.map((chunk, idx) => {
    if (/[◇◈]/.test(chunk) || /^[-─—*·\s]{5,}$/.test(chunk)) {
      return { type: "divider" };
    }

    const lines = chunk
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 1) {
      const single = lines[0] ?? "";
      if (/ORANGE ALERT|UNAUTHORIZED/i.test(single) || (isAllCapsLine(single) && /^[“"]/.test(single))) {
        return { type: "alert", text: single };
      }
      if (idx === chunks.length - 1 && isAllCapsLine(single)) {
        return { type: "closing", text: single };
      }
      return { type: "paragraph", text: single };
    }

    if (lines.every((line) => isAllCapsLine(line))) {
      return { type: "dispatch", lines };
    }

    return { type: "paragraph", text: lines.join(" ") };
  });
}

export const thrillerPrologueBlocks: PrologueBlock[] = parsePrologueBlocks(PROLOGUE_RAW_TEXT);
