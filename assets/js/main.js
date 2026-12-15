document.addEventListener('DOMContentLoaded', () => {
  const field = document.querySelector('.particle-field');
  if (field) {
    field.classList.remove('particle-field');
    field.classList.add('microbiology-field');

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    field.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let cells = [];
    let molecules = [];
    let synthesisParticles = [];
    let labels = [];
    let width = 0;
    let height = 0;
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;
      const shift = scrollDelta * 0.09;

      [cells, molecules, synthesisParticles].forEach(collection => {
        collection.forEach(object => {
          object.y += shift;
          if (object.y < -70) object.y = height + 70;
          if (object.y > height + 70) object.y = -70;
        });
      });
      labels.forEach(label => {
        label.y += shift;
      });
    }, { passive: true });

    const types = ['coccus', 'diplococcus', 'streptococcus', 'staphylococcus', 'bacillus', 'diplobacillus', 'streptobacillus', 'vibrio', 'spirillum'];
    const flagellaTypes = ['peritrichous', 'monotrichous', 'lophotrichous', 'amphitrichous'];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 700 ? 14 : Math.max(24, Math.min(38, Math.floor(width / 42)));
      cells = Array.from({ length: count }, (_, i) => ({
        x: (i * 173 + 61) % width,
        y: (i * 277 + 99) % height,
        vx: (0.28 + (i % 4) * 0.09) * (i % 2 ? 1 : -1),
        vy: (0.18 + (i % 5) * 0.045) * (i % 3 ? 1 : -1),
        radius: 9 + (i % 4) * 3,
        angle: i * 0.73,
        spin: (i % 2 ? 1 : -1) * 0.001,
        phase: i * 1.41,
        type: types[i % types.length],
        flagella: flagellaTypes[i % flagellaTypes.length],
        depth: 0.72 + (i % 5) * 0.07
      }));

      const moleculeCount = width < 700 ? 10 : Math.max(16, Math.min(28, Math.floor(width / 48)));
      molecules = Array.from({ length: moleculeCount }, (_, i) => {
        const kind = i % 4 === 0 ? 'antibody' : i % 4 === 1 ? 'antigen' : i % 4 === 2 ? 'enzyme' : 'ligand';
        return {
          kind,
          x: (i * 197 + 131) % width,
          y: (i * 311 + 167) % height,
          vx: (0.12 + (i % 5) * 0.035) * (i % 2 ? 1 : -1),
          vy: (0.09 + (i % 4) * 0.028) * (i % 3 ? 1 : -1),
          angle: i * 0.67,
          spin: (i % 2 ? 1 : -1) * 0.0012,
          radius: kind === 'antibody' ? 9 : kind === 'antigen' ? 7 : kind === 'enzyme' ? 13 : 5,
          paired: null,
          phase: i * 1.73
        };
      });

      const synthesisCount = width < 700 ? 5 : 9;
      synthesisParticles = Array.from({ length: synthesisCount }, (_, i) => ({
        kind: ['dna', 'mrna', 'trna', 'rrna', 'protein'][i % 5],
        x: (i * 229 + 73) % width,
        y: (i * 263 + 241) % height,
        vx: (0.10 + (i % 3) * 0.025) * (i % 2 ? 1 : -1),
        vy: (0.07 + (i % 4) * 0.018) * (i % 3 ? 1 : -1),
        angle: i * 0.81,
        spin: (i % 2 ? 1 : -1) * 0.0009,
        phase: i * 1.37,
        radius: 7 + (i % 3) * 2
      }));
    };

    const bacteriumGradient = (x, y, r, cyan) => {
      const gradient = ctx.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.1, x, y, r);
      gradient.addColorStop(0, cyan ? 'rgba(150,255,249,.48)' : 'rgba(183,174,255,.42)');
      gradient.addColorStop(0.45, cyan ? 'rgba(68,215,210,.26)' : 'rgba(154,130,255,.22)');
      gradient.addColorStop(1, cyan ? 'rgba(25,115,125,.08)' : 'rgba(72,62,145,.08)');
      return gradient;
    };

    const drawCoccus = (r, cyan) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = bacteriumGradient(-r * 0.3, -r * 0.3, r, cyan);
      ctx.fill();
      ctx.strokeStyle = cyan ? 'rgba(95,235,229,.48)' : 'rgba(166,149,255,.42)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.28, -r * 0.32, r * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(220,255,253,.16)';
      ctx.fill();

      ctx.fillStyle = cyan ? 'rgba(190,255,251,.24)' : 'rgba(210,204,255,.20)';
      for (let i = 0; i < 7; i++) {
        const a = i * 2.399;
        const dist = r * (0.18 + (i % 3) * 0.16);
        ctx.beginPath();
        ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist, Math.max(.45, r * .035), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawRod = (r, cyan, wobble = 0) => {
      ctx.save();
      ctx.rotate(wobble);
      const length = r * 2.1;
      ctx.beginPath();
      ctx.moveTo(-length * 0.5 + r * 0.45, -r);
      ctx.quadraticCurveTo(-length * 0.5 - r * 0.1, -r, -length * 0.5 - r * 0.25, 0);
      ctx.quadraticCurveTo(-length * 0.5 - r * 0.1, r, -length * 0.5 + r * 0.45, r);
      ctx.lineTo(length * 0.5 - r * 0.45, r);
      ctx.quadraticCurveTo(length * 0.5 + r * 0.25, r, length * 0.5 + r * 0.25, 0);
      ctx.quadraticCurveTo(length * 0.5 + r * 0.25, -r, length * 0.5 - r * 0.45, -r);
      ctx.closePath();
      ctx.fillStyle = bacteriumGradient(-r * 0.25, -r * 0.3, r * 1.4, cyan);
      ctx.fill();
      ctx.strokeStyle = cyan ? 'rgba(95,235,229,.42)' : 'rgba(166,149,255,.38)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.strokeStyle = cyan ? 'rgba(190,255,251,.09)' : 'rgba(210,204,255,.08)';
      ctx.lineWidth = .7;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-length * .38, i * r * .28);
        ctx.quadraticCurveTo(0, i * r * .42, length * .38, i * r * .22);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawVibrio = (r, cyan) => {
      ctx.beginPath();
      ctx.moveTo(-r * 1.15, r * 0.55);
      ctx.bezierCurveTo(-r * 0.7, -r * 1.25, r * 0.7, -r * 0.75, r * 1.15, r * 0.3);
      ctx.bezierCurveTo(r * 0.45, r * 1.1, -r * 0.45, r * 1.15, -r * 1.15, r * 0.55);
      ctx.closePath();
      ctx.fillStyle = bacteriumGradient(-r * 0.2, -r * 0.3, r * 1.5, cyan);
      ctx.fill();
      ctx.strokeStyle = cyan ? 'rgba(95,235,229,.48)' : 'rgba(166,149,255,.42)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    const drawSpirillum = (r, cyan, time) => {
      ctx.beginPath();
      for (let x = -r * 2.2; x <= r * 2.2; x += 2) {
        const y = Math.sin((x / r) * 2.2 + time * 0.001) * r * 0.62;
        if (x === -r * 2.2) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = cyan ? 'rgba(95,235,229,.52)' : 'rgba(166,149,255,.44)';
      ctx.lineWidth = r * 0.72;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = cyan ? 'rgba(190,255,251,.16)' : 'rgba(210,204,255,.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawFlagellum = (startX, startY, endAngle, length, wave, cyan) => {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      const ex = startX + Math.cos(endAngle) * length;
      const ey = startY + Math.sin(endAngle) * length;
      const mx = (startX + ex) * 0.5 + Math.sin(wave) * length * 0.12;
      const my = (startY + ey) * 0.5 + Math.cos(wave) * length * 0.12;
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.strokeStyle = cyan ? 'rgba(68,215,210,.34)' : 'rgba(154,130,255,.28)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
    };

    const drawFlagella = (cell, r, time) => {
      const cyan = cell.phase % 2 > 1;
      const wave = time * 0.003 + cell.phase;
      if (cell.flagella === 'peritrichous') {
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + cell.phase;
          drawFlagellum(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, a + 0.5 * Math.sin(wave + i), r * 2.6, wave + i, cyan);
        }
      } else if (cell.flagella === 'monotrichous') {
        drawFlagellum(r * 1.1, 0, 0.05 * Math.sin(wave), r * 3.2, wave, cyan);
      } else if (cell.flagella === 'lophotrichous') {
        for (let i = -2; i <= 2; i++) drawFlagellum(r * 1.05, i * r * 0.16, i * 0.18 + wave * 0.08, r * 2.8, wave + i, cyan);
      } else {
        drawFlagellum(r * 1.1, 0, 0.05 * Math.sin(wave), r * 2.6, wave, cyan);
        drawFlagellum(-r * 1.1, 0, Math.PI + 0.05 * Math.sin(wave), r * 2.6, wave + 1, cyan);
      }
    };

    const drawAntibody = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.scale(.9 + Math.sin(time * .001 + m.phase) * .025, .9 + Math.cos(time * .001 + m.phase) * .025);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * .95, -r * 1.55);
      ctx.quadraticCurveTo(-r * .72, -r * .55, 0, r * .2);
      ctx.quadraticCurveTo(r * .72, -r * .55, r * .95, -r * 1.55);
      ctx.strokeStyle = 'rgba(178,226,255,.82)';
      ctx.lineWidth = r * .28;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * .95, -r * 1.55); ctx.lineTo(-r * 1.28, -r * 1.82);
      ctx.moveTo(r * .95, -r * 1.55); ctx.lineTo(r * 1.28, -r * 1.82);
      ctx.strokeStyle = 'rgba(68,215,210,.72)';
      ctx.lineWidth = r * .16;
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, r * .2, r * .2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(178,226,255,.64)'; ctx.fill();
      ctx.restore();
    };

    const drawAntigen = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.rotate(Math.sin(time * .0004 + m.phase) * .12);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        const rr = r * (i % 2 ? .82 : 1.12);
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(154,130,255,.42)'; ctx.fill();
      ctx.strokeStyle = 'rgba(203,193,255,.82)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(r * .12, -r * .12, r * .18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244,241,255,.42)'; ctx.fill();
      ctx.restore();
    };

    const drawEnzyme = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.rotate(Math.sin(time * .0005 + m.phase) * .16);
      ctx.beginPath();
      ctx.moveTo(-r * .95, -r * .45);
      ctx.bezierCurveTo(-r * 1.15, r * .25, -r * .55, r * .9, r * .15, r * .72);
      ctx.bezierCurveTo(r * 1.05, r * .8, r * 1.18, -.25 * r, r * .48, -r * .86);
      ctx.bezierCurveTo(-r * .15, -r * 1.08, -r * .7, -r * .82, -r * .95, -r * .45);
      ctx.closePath();
      const gradient = ctx.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r);
      gradient.addColorStop(0, 'rgba(130,255,244,.62)');
      gradient.addColorStop(.55, 'rgba(68,215,210,.32)');
      gradient.addColorStop(1, 'rgba(25,105,115,.12)');
      ctx.fillStyle = gradient; ctx.fill();
      ctx.strokeStyle = 'rgba(112,240,232,.68)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(r * .55, r * .05, r * .22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(7,10,18,.72)'; ctx.fill();
      ctx.restore();
    };

    const drawLigand = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.rotate(m.angle + time * .0002);
      ctx.strokeStyle = 'rgba(190,203,255,.74)';
      ctx.fillStyle = 'rgba(154,130,255,.48)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-r * 1.4, 0); ctx.lineTo(0, -r); ctx.lineTo(r * 1.4, 0); ctx.lineTo(0, r); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * .28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(220,255,253,.7)'; ctx.fill();
      ctx.restore();
    };

    const drawDNA = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.lineCap = 'round';
      const pointsA = [], pointsB = [];
      for (let x = -r * 2.2; x <= r * 2.2; x += 2) {
        const wave = (x / r) * 1.7 + time * .001 + m.phase;
        pointsA.push([x, Math.sin(wave) * r * .72]);
        pointsB.push([x, -Math.sin(wave) * r * .72]);
      }
      ctx.strokeStyle = 'rgba(68,215,210,.64)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); pointsA.forEach((p,i) => i ? ctx.lineTo(p[0],p[1]) : ctx.moveTo(p[0],p[1])); ctx.stroke();
      ctx.strokeStyle = 'rgba(154,130,255,.58)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); pointsB.forEach((p,i) => i ? ctx.lineTo(p[0],p[1]) : ctx.moveTo(p[0],p[1])); ctx.stroke();
      ctx.strokeStyle = 'rgba(220,255,253,.22)'; ctx.lineWidth = .8;
      for (let i = 0; i < pointsA.length; i += 7) {
        ctx.beginPath(); ctx.moveTo(pointsA[i][0], pointsA[i][1]); ctx.lineTo(pointsB[i][0], pointsB[i][1]); ctx.stroke();
      }
      ctx.restore();
    };

    const drawMRNA = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const x = -r * 2.3 + i * r * .29;
        const y = Math.sin(i * 1.12 + time * .0012 + m.phase) * r * .38;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = 'rgba(158,184,255,.70)'; ctx.lineWidth = r * .26; ctx.lineCap = 'round'; ctx.stroke();
      ctx.strokeStyle = 'rgba(68,215,210,.30)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-r * 2.3, r * .75); ctx.lineTo(r * 2.3, r * .75); ctx.stroke();
      ctx.restore();
    };

    const drawTRNA = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.rotate(Math.sin(time * .0007 + m.phase) * .12);
      ctx.beginPath();
      ctx.moveTo(-r * .72, -r * .12); ctx.quadraticCurveTo(-r * .95, r * 1.1, 0, r * .62);
      ctx.quadraticCurveTo(r * .95, r * 1.1, r * .72, -r * .12);
      ctx.moveTo(-r * .72, -r * .12); ctx.quadraticCurveTo(-r * .35, -r * 1.05, r * .35, -r * .72);
      ctx.quadraticCurveTo(r * .95, -r * .42, r * .72, -r * .12);
      ctx.strokeStyle = 'rgba(203,193,255,.78)'; ctx.lineWidth = r * .18; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * .28, r * .62); ctx.lineTo(r * .28, r * .62);
      ctx.strokeStyle = 'rgba(68,215,210,.74)'; ctx.lineWidth = r * .12; ctx.stroke();
      ctx.beginPath(); ctx.arc(r * .58, -r * .98, r * .18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(190,255,251,.46)'; ctx.fill();
      ctx.restore();
    };

    const drawRRNA = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.rotate(time * .00008 + m.phase);
      const subunits = [[-r*.55,-r*.15,r*.38],[r*.15,-r*.52,r*.45],[r*.62,r*.28,r*.34],[-r*.35,r*.65,r*.42],[r*.05,r*.28,r*.48]];
      subunits.forEach((s,i) => {
        ctx.beginPath(); ctx.arc(s[0],s[1],s[2],0,Math.PI*2);
        ctx.fillStyle = i%2 ? 'rgba(68,215,210,.38)' : 'rgba(154,130,255,.34)'; ctx.fill();
        ctx.strokeStyle = 'rgba(190,255,251,.48)'; ctx.lineWidth = .8; ctx.stroke();
      });
      ctx.restore();
    };

    const drawSynthesizedProtein = (m, time) => {
      const r = m.radius;
      ctx.save();
      ctx.rotate(m.angle + time * .00015);
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = i * 1.65 + time * .0004 + m.phase;
        const x = (i - 3) * r * .55 + Math.cos(a) * r * .28;
        const y = Math.sin(a) * r * .72;
        i ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
      }
      ctx.strokeStyle = 'rgba(220,255,253,.72)'; ctx.lineWidth = r * .34; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = 'rgba(68,215,210,.40)'; ctx.lineWidth = r * .09;
      ctx.stroke();
      ctx.restore();
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);

      synthesisParticles.forEach(m => {
        m.angle += m.spin;
        m.x += m.vx + Math.sin(time * .0003 + m.phase) * .035;
        m.y += m.vy + Math.cos(time * .00025 + m.phase) * .025;
        if (m.x < -55) m.x = width + 55;
        if (m.x > width + 55) m.x = -55;
        if (m.y < -55) m.y = height + 55;
        if (m.y > height + 55) m.y = -55;

        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.angle);
        ctx.scale(.82, .82);
        if (m.kind === 'dna') drawDNA(m, time);
        else if (m.kind === 'mrna') drawMRNA(m, time);
        else if (m.kind === 'trna') drawTRNA(m, time);
        else if (m.kind === 'rrna') drawRRNA(m, time);
        else drawSynthesizedProtein(m, time);
        ctx.restore();
      });

      for (let i = 0; i < synthesisParticles.length; i++) {
        const mrna = synthesisParticles.find(p => p.kind === 'mrna');
        const rrna = synthesisParticles.find(p => p.kind === 'rrna');
        const trna = synthesisParticles.find(p => p.kind === 'trna');
        if (mrna && rrna && trna) {
          const drawLink = (a,b) => {
            const dx=b.x-a.x, dy=b.y-a.y, d=Math.sqrt(dx*dx+dy*dy);
            if(d<180){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.setLineDash([3,5]);ctx.strokeStyle='rgba(68,215,210,.10)';ctx.lineWidth=.7;ctx.stroke();ctx.setLineDash([])}
          };
          drawLink(mrna,rrna); drawLink(mrna,trna);
        }
      }

      molecules.forEach(m => {
        m.angle += m.spin;
        if (m.paired === null) {
          m.x += m.vx;
          m.y += m.vy;
        }
        if (m.x < -30) m.x = width + 30;
        if (m.x > width + 30) m.x = -30;
        if (m.y < -30) m.y = height + 30;
        if (m.y > height + 30) m.y = -30;
      });

      molecules.forEach((m, i) => {
        if (m.paired !== null) {
          const partner = molecules[m.paired];
          if (partner) {
            const dx = partner.x - m.x;
            const dy = partner.y - m.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance > 58) {
              m.paired = null;
              partner.paired = null;
            } else if (distance > 20) {
              m.x += dx * .018;
              m.y += dy * .018;
            }
          }
          return;
        }

        let nearest = null;
        let nearestDistance = 30;
        molecules.forEach((candidate, j) => {
          if (i === j || candidate.paired !== null) return;
          const compatible = (m.kind === 'antibody' && candidate.kind === 'antigen') ||
            (m.kind === 'antigen' && candidate.kind === 'antibody') ||
            (m.kind === 'enzyme' && candidate.kind === 'ligand') ||
            (m.kind === 'ligand' && candidate.kind === 'enzyme');
          if (!compatible) return;
          const dx = candidate.x - m.x;
          const dy = candidate.y - m.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < nearestDistance) {
            nearest = j;
            nearestDistance = distance;
          }
        });
        if (nearest !== null) {
          m.paired = nearest;
          molecules[nearest].paired = i;
        }
      });

      molecules.forEach(m => {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.angle);
        ctx.scale(m.paired === null ? .82 : 1, m.paired === null ? .82 : 1);
        if (m.kind === 'antibody') drawAntibody(m, time);
        else if (m.kind === 'antigen') drawAntigen(m, time);
        else if (m.kind === 'enzyme') drawEnzyme(m, time);
        else drawLigand(m, time);
        ctx.restore();

        if (m.paired !== null) {
          const partner = molecules[m.paired];
          if (partner && partner.x !== m.x) {
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(partner.x, partner.y);
            ctx.setLineDash([2, 4]);
            ctx.strokeStyle = m.kind === 'enzyme' || partner.kind === 'enzyme'
              ? 'rgba(68,215,210,.24)' : 'rgba(178,226,255,.24)';
            ctx.lineWidth = .8;
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      });

      cells.forEach((cell) => {
        cell.x += cell.vx;
        cell.y += cell.vy;
        cell.angle += cell.spin;
        if (cell.x < -70) cell.x = width + 70;
        if (cell.x > width + 70) cell.x = -70;
        if (cell.y < -70) cell.y = height + 70;
        if (cell.y > height + 70) cell.y = -70;

        ctx.save();
        ctx.translate(cell.x, cell.y);
        ctx.rotate(cell.angle);
        ctx.scale(cell.depth, cell.depth);

        const r = cell.radius;
        const cyan = cell.phase % 2 > 1;

        if (cell.type === 'diplococcus') {
          ctx.translate(-r * 0.65, 0); drawCoccus(r * 0.82, cyan);
          ctx.translate(r * 1.3, 0); drawCoccus(r * 0.82, cyan);
        } else if (cell.type === 'streptococcus') {
          for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(i * r * 1.55, Math.sin(i) * r * 0.25); drawCoccus(r * 0.72, cyan); ctx.restore(); }
        } else if (cell.type === 'staphylococcus') {
          const positions = [[-r*.7,-r*.4],[r*.55,-r*.5],[0,r*.45],[-r*.9,r*.65],[r*.9,r*.55],[0,-r*.95]];
          positions.forEach((p, i) => { ctx.save(); ctx.translate(p[0], p[1]); drawCoccus(r * (i % 2 ? 0.58 : 0.68), cyan); ctx.restore(); });
        } else if (cell.type === 'diplobacillus') {
          drawRod(r, cyan); ctx.save(); ctx.translate(r * 2.15, 0); drawRod(r, cyan); ctx.restore();
        } else if (cell.type === 'streptobacillus') {
          for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(i * r * 1.8, 0); drawRod(r * 0.78, cyan); ctx.restore(); }
        } else if (cell.type === 'vibrio') {
          drawVibrio(r, cyan);
        } else if (cell.type === 'spirillum') {
          drawSpirillum(r, cyan, time + cell.phase * 100);
        } else {
          drawRod(r, cyan, Math.sin(time * 0.0008 + cell.phase) * 0.04);
        }

        if (cell.type === 'bacillus' || cell.type === 'diplobacillus' || cell.type === 'streptobacillus') {
          drawFlagella(cell, r, time);
        }
        ctx.restore();
      });

      drawLabels(time);

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        requestAnimationFrame(draw);
      }
    };

    const names = {
      coccus: 'Coccus', diplococcus: 'Diplococcus', streptococcus: 'Streptococcus',
      staphylococcus: 'Staphylococcus', bacillus: 'Bacillus', diplobacillus: 'Diplobacillus',
      streptobacillus: 'Streptobacillus', vibrio: 'Vibrio', spirillum: 'Spirillum',
      antibody: 'Antibody', antigen: 'Antigen', enzyme: 'Protein enzyme', ligand: 'Ligand',
      dna: 'DNA', mrna: 'mRNA', trna: 'tRNA', rrna: 'rRNA', protein: 'Synthesized protein'
    };

    window.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const x = event.clientX;
      const y = event.clientY;
      let target = null;
      let targetDistance = 20;

      const consider = (object, name, extraRadius = 0) => {
        const dx = object.x - x;
        const dy = object.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < targetDistance + extraRadius) {
          targetDistance = distance;
          target = { x: object.x, y: object.y, name };
        }
      };

      synthesisParticles.forEach(object => consider(object, names[object.kind], object.radius * .8));
      molecules.forEach(object => consider(object, names[object.kind], object.radius));
      cells.forEach(object => consider(object, names[object.type], object.radius * 1.2));

      if (target) {
        labels.push({ ...target, expires: performance.now() + 2200 });
        if (labels.length > 6) labels.shift();
      }
    });

    const drawLabels = (time) => {
      labels = labels.filter(label => label.expires > time);
      labels.forEach(label => {
        ctx.save();
        ctx.font = '700 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const paddingX = 8;
        const textWidth = ctx.measureText(label.name).width;
        const boxWidth = textWidth + paddingX * 2;
        const boxHeight = 26;
        const boxX = Math.max(boxWidth / 2 + 4, Math.min(width - boxWidth / 2 - 4, label.x));
        const boxY = Math.max(boxHeight / 2 + 4, label.y - 34);
        ctx.beginPath();
        ctx.roundRect(boxX - boxWidth / 2, boxY - boxHeight / 2, boxWidth, boxHeight, 7);
        ctx.fillStyle = 'rgba(7,10,18,.88)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(68,215,210,.46)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#dffdfa';
        ctx.fillText(label.name, boxX, boxY);
        ctx.restore();
      });
    };

    resize();
    window.addEventListener('resize', resize);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(performance.now());
    } else {
      requestAnimationFrame(draw);
    }
  }

  const menu = document.querySelector('.menu-btn');
  const links = document.querySelector('.nav-links');
  if (menu && links) {
    menu.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => links.classList.remove('open'));
    });
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const decimals = el.dataset.decimals ? Number(el.dataset.decimals) : 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const value = target * progress;
      el.textContent = value.toFixed(decimals) + (el.dataset.suffix || '');
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  });
});