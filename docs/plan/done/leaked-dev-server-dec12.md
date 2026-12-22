# Leaked dev server exhausts the host's ephemeral ports: a process an agent started and never stopped

Status: closed 2026-12-16, see the last ticks; before that: proposed 2026-12-12 — a record and proposals only; nothing here is decided. Rule in question: `agent.B1` "What you create, you remove". Reads the decision rule of [agent-painpoints-oct28.md](agent-painpoints-oct28.md) item 3.

## Owner, verbatim (2026-12-12)

- "có lúc nó bị vậy là sao? lỗi phía cloudflare à? ta liệu có thể cải thiện gì không?"
- "nhưng sao một vài tiến trình mà chiếm được hết sạch cổng???"
- "kinh khủng vậy phải ghi painpoint vào akidevrule repo và gửi cho lead team aiobox để cho team làm việc tiếp"

## Incident (measured 2026-12-12, macOS)

1. **Symptom:** a desktop app reported its local MCP server "running, but refusing connections" and advised Restart. The server was healthy: listening on `127.0.0.1`, accept queue `0/0/128`.
2. **Real error:** every new outbound TCP connect on the host failed with `EADDRNOTAVAIL` ("Can't assign requested address"), loopback included — not `ECONNREFUSED`. The Cloudflare tunnel was not involved.
3. **Cause:** a `wrangler pages dev` an agent had started through an MCP server's process-start tool ran unattended for 6 days. Its `workerd` child held ~16,184 established connections to wrangler's internal loopback port (~32,400 established sockets host-wide, both ends counted), at 97% CPU and 1.3 GB RSS. The macOS ephemeral range is 49152–65535 = 16,384 ports, shared by every process: one leaking process empties it for the whole host.
4. **Why workerd never closed them:** unverified — a wrangler/workerd leak, or a client hitting the dev port in a loop.
5. **Fix:** `SIGTERM` to the wrangler process tree; the ports drained within a minute and the MCP server answered at once.

## Rule coverage

`agent.B1` already rules it: "Anything you or a command you ran created outside the harness scratchpad — … window or process — is removed by you once the work it served is merged or abandoned, in the same turn". The text was delivered and broken, so under agent-painpoints-oct28 item 3's decision rule this is a compliance gap: the next step is a mechanism, never more wording. No rule text change is proposed.

## Proposals (none scheduled)

- **P1. The tool that starts a process reaps it.** An MCP process-start tool records the starting session and stops or flags a task whose session ended or that outlives an age limit. Belongs to that tool's repository, not this corpus.
- **P2. Diagnostic lookup**, only once a second consumer needs it (`docs.A6` bar): `EADDRNOTAVAIL` on a loopback connect means ephemeral exhaustion; find the holder with `netstat -an -p tcp | awk '$6=="ESTABLISHED"{print $5}' | sort | uniq -c | sort -rn | head`, then `lsof -nP -iTCP:<port>`.
- **P3. Apps tell exhaustion from refusal.** A client distinguishes `EADDRNOTAVAIL` from `ECONNREFUSED` and never advises restarting a healthy server for a host-wide exhaustion. Belongs to each app's repository.

## Items

- [x] 1. Owner decides P1–P3: land, move to the owning repository, or close with the reason. Decided 2026-12-16 under the owner's order to settle leftovers: P1 handed to the MCP server repository as a pinned note; P2 closed, no second consumer needs it; P3 already ships in the desktop app, which names exhausted ports as such.
