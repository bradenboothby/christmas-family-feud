import { describe, expect, it } from "vitest";
import {
  closeBuzzers,
  formatSeconds,
  initialBuzzer,
  LATE_BUZZ_WINDOW_MS,
  openBuzzers,
  recordBuzz,
} from "./buzzer";

const elf = { team: "a", name: "Grandma", deviceId: "phone-1" } as const;
const reindeer = { team: "b", name: null, deviceId: "phone-2" } as const;

describe("buzzers", () => {
  it("ignores buzzes while closed", () => {
    expect(recordBuzz(initialBuzzer, elf, 100)).toBe(initialBuzzer);
  });

  it("locks on the first buzz and records the reaction time", () => {
    const open = openBuzzers(initialBuzzer, 1_000);
    expect(open.state).toEqual({ status: "open", session: 1, buzzes: [] });

    const buzzed = recordBuzz(open, elf, 1_420);
    expect(buzzed.state.status).toBe("locked");
    expect(buzzed.state.buzzes).toEqual([{ ...elf, afterMs: 420 }]);
  });

  it("records the other team's slower buzz, but only once per team", () => {
    let machine = recordBuzz(openBuzzers(initialBuzzer, 0), elf, 400);
    machine = recordBuzz(machine, { ...elf, deviceId: "phone-3" }, 450);
    machine = recordBuzz(machine, reindeer, 530);
    machine = recordBuzz(machine, reindeer, 600);
    expect(machine.state.buzzes.map((buzz) => [buzz.team, buzz.afterMs])).toEqual([
      ["a", 400],
      ["b", 530],
    ]);
  });

  it("drops a slower buzz that comes in long after the winner", () => {
    const machine = recordBuzz(openBuzzers(initialBuzzer, 0), elf, 400);
    expect(recordBuzz(machine, reindeer, 401 + LATE_BUZZ_WINDOW_MS)).toBe(machine);
  });

  it("starts a fresh session each time the buzzers open", () => {
    const first = recordBuzz(openBuzzers(initialBuzzer, 0), elf, 400);
    const second = openBuzzers(closeBuzzers(first), 5_000);
    expect(second.state).toEqual({ status: "open", session: 2, buzzes: [] });
  });

  it("tidies player names", () => {
    const machine = recordBuzz(
      openBuzzers(initialBuzzer, 0),
      { ...elf, name: "   Uncle    Bob, the  Greatest Ever  " },
      10,
    );
    expect(machine.state.buzzes[0].name).toBe("Uncle Bob, the Great");
    const blank = recordBuzz(openBuzzers(initialBuzzer, 0), { ...elf, name: "  " }, 10);
    expect(blank.state.buzzes[0].name).toBeNull();
  });

  it("formats reaction times", () => {
    expect(formatSeconds(420)).toBe("0.42s");
    expect(formatSeconds(1_005)).toBe("1.00s");
  });
});
