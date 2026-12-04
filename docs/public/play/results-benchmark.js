function svgNode(name, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

export function showBenchmark(container, { label, value, unit = '', lowerIsBetter = false }, reference) {
  container.replaceChildren();
  const heading = document.createElement('h2');
  heading.textContent = `${label} benchmark`;
  const summary = document.createElement('p');
  const format = number => `${Number(number.toFixed(1))}${unit}`;
  const hasResult = Number.isFinite(value);
  const yourResult = hasResult ? `Your result: ${format(value)}.` : 'No valid result to rank.';
  container.append(heading, summary);

  const { mean, standardDeviation, sourceLabel, sourceUrl } = reference ?? {};
  if (!Number.isFinite(mean) || !Number.isFinite(standardDeviation)
      || standardDeviation <= 0 || !sourceLabel || !sourceUrl) {
    summary.textContent = `${yourResult} A world average and percentile are unavailable for this game.`;
    return;
  }

  const svg = svgNode('svg', { viewBox: '0 0 320 100', 'aria-hidden': 'true' });
  const x = point => 160 + 36 * point;
  const density = point => Math.exp(-point * point / 2);
  const y = point => 86 - 72 * density(point);
  const points = Array.from({ length: 81 }, (_, index) => {
    const point = (index - 40) / 10;
    return `${x(point)},${y(point)}`;
  });
  svg.append(
    svgNode('line', { class: 'benchmark-axis', x1: 16, x2: 304, y1: 86, y2: 86 }),
    svgNode('line', { class: 'benchmark-axis', x1: 160, x2: 160, y1: 14, y2: 86 }),
    svgNode('polyline', { class: 'benchmark-curve', points: points.join(' ') })
  );

  let rank = '';
  if (hasResult) {
    const z = (value - mean) / standardDeviation;
    const marker = Math.max(-4, Math.min(4, z));
    const performance = lowerIsBetter ? -z : z;
    const p = Array.from({ length: 1000 }, (_, i) => -5 + (i + .5) / 100)
      .reduce((area, point) => point <= performance ? area + density(point) : area, 0) / Math.sqrt(2 * Math.PI);
    rank = ` Estimated performance percentile: ${p < 1 ? '<1' : p > 99 ? '>99' : Math.round(p)}.`;
    svg.append(svgNode('circle', { class: 'benchmark-marker', cx: x(marker), cy: y(marker), r: 5 }));
  }
  summary.textContent = `${yourResult} Reference average: ${format(mean)}.${rank}`;
  const source = document.createElement('a');
  source.href = sourceUrl;
  source.textContent = sourceLabel;
  container.append(svg, source);
}
