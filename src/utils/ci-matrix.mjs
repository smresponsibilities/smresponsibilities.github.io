// Integer tenths of a minute keep comparisons and slot ties exact.
function value(input, name, min, max, integer = false) {
  const text = String(input).trim();
  if (!(integer ? /^\d+$/ : /^\d+(?:\.\d)?$/).test(text))
    throw new Error(name + (integer ? ' must be a whole number.' : ' must be a number with at most one decimal place.'));
  const n = Number(text);
  if (n < min || n > max) throw new Error(name + ' must be between ' + min + ' and ' + max + '.');
  return integer ? n : Math.round(n * 10);
}

export function planMatrix(lines, setup, slots) {
  if (typeof lines !== 'string' || lines.length > 4096) throw new Error('Use at most 4,096 characters for the job list.');
  const count = value(slots, 'Parallel slots', 1, 32, true);
  const overhead = value(setup, 'Setup per job', 0, 1440);
  const jobs = lines.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!jobs.length || jobs.length > 32) throw new Error('Enter between 1 and 32 jobs.');
  const end = Array(count).fill(0);
  let total = 0;
  const rows = jobs.map((line, index) => {
    const colon = line.lastIndexOf(':');
    const name = line.slice(0, colon).trim();
    if (colon <= 0 || !name || name.length > 48) throw new Error('Job ' + (index + 1) + ': use a name (1–48 characters), a colon, then minutes.');
    const work = value(line.slice(colon + 1), 'Work for job ' + (index + 1), 0.1, 1440);
    const slot = end.indexOf(Math.min(...end));
    const start = end[slot];
    end[slot] += overhead + work;
    total += overhead + work;
    return { name, slot: slot + 1, start: start / 10, finish: end[slot] / 10 };
  });
  return { rows, runnerMinutes: total / 10, finishMinutes: Math.max(...end) / 10 };
}
