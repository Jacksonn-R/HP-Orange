import { ExportFormat, SHIFTS, ShiftName, StaffMember, TEAMS, TeamName, resolveTeamLeader } from '../types/roster';

export interface ExportFilter {
  shift: 'Todos' | ShiftName;
  team: 'Todas' | TeamName;
  format: ExportFormat;
}

export function getFilteredStaff(staff: StaffMember[], shift: 'Todos' | ShiftName, team: 'Todas' | TeamName): StaffMember[] {
  return staff.filter(
    (p) => (shift === 'Todos' || p.shift === shift) && (team === 'Todas' || p.team === team),
  );
}

export function downloadCsvReport(staff: StaffMember[], shift: 'Todos' | ShiftName, team: 'Todas' | TeamName): void {
  const filtered = getFilteredStaff(staff, shift, team);
  const header = ['Nome', 'Turno', 'Equipe', 'Função'].join(';');
  const rows = filtered.map((person) => {
    const teamMembers = filtered.filter((p) => p.shift === person.shift && p.team === person.team);
    const leader = resolveTeamLeader(teamMembers);
    const roleLabel = leader && leader.id === person.id ? 'Líder' : 'Integrante';
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    return [escapeCell(person.name), escapeCell(person.shift), escapeCell(person.team), escapeCell(roleLabel)].join(';');
  });

  const csvContent = '\uFEFF' + [header, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, buildFilename(shift, team, 'csv'));
}

export function downloadPngReport(staff: StaffMember[], shift: 'Todos' | ShiftName, team: 'Todas' | TeamName): void {
  const filtered = getFilteredStaff(staff, shift, team);
  const shiftsToRender = shift === 'Todos' ? SHIFTS.map((s) => s.name) : [shift];
  const teamsToRender = team === 'Todas' ? TEAMS : [team];

  const blocks: { shift: ShiftName; team: TeamName; leaderName: string; members: StaffMember[] }[] = [];
  shiftsToRender.forEach((sh) => {
    teamsToRender.forEach((tm) => {
      const members = filtered.filter((p) => p.shift === sh && p.team === tm);
      if (members.length === 0) return;
      const leader = resolveTeamLeader(members);
      blocks.push({
        shift: sh,
        team: tm,
        leaderName: leader ? leader.name : 'Não definido',
        members,
      });
    });
  });

  const width = 1200;
  const cols = 2;
  const cardWidth = 540;
  const gap = 24;
  const paddingX = 48;
  const headerHeight = 140;
  const rowCount = Math.max(1, Math.ceil(blocks.length / cols));
  const cardHeight = 148;
  const height = Math.max(420, headerHeight + rowCount * (cardHeight + gap) + 60);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFF8F6';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, 112);
  ctx.strokeStyle = '#E0C0B5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 112);
  ctx.lineTo(width, 112);
  ctx.stroke();

  ctx.fillStyle = '#923100';
  ctx.beginPath();
  ctx.arc(paddingX + 26, 56, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HO', paddingX + 26, 57);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#251914';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Hospital de Orange — Escala Oficial', paddingX + 68, 52);

  ctx.fillStyle = '#584239';
  ctx.font = '16px sans-serif';
  const shiftDesc = shift === 'Todos' ? 'Todos os turnos' : `Turno ${shift}`;
  const teamDesc = team === 'Todas' ? 'Todas as equipes' : `Equipe ${team}`;
  ctx.fillText(`${shiftDesc} · ${teamDesc} · ${filtered.length} profissionais`, paddingX + 68, 80);

  if (blocks.length === 0) {
    ctx.fillStyle = '#584239';
    ctx.font = '18px sans-serif';
    ctx.fillText('Nenhum registro encontrado para os filtros selecionados.', paddingX, headerHeight + 48);
  } else {
    blocks.forEach((block, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = paddingX + col * (cardWidth + gap);
      const y = headerHeight + row * (cardHeight + gap);

      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, x, y, cardWidth, cardHeight, 12);
      ctx.fill();
      ctx.strokeStyle = '#E0C0B5';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#B84308';
      roundRect(ctx, x + 16, y + 16, 76, 28, 6);
      ctx.fill();

      ctx.fillStyle = '#FFE5DC';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(block.team, x + 54, y + 30);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#251914';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`Líder: ${block.leaderName}`, x + 104, y + 35);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#584239';
      ctx.font = '13px monospace';
      ctx.fillText(`${block.shift} · ${block.members.length}`, x + cardWidth - 16, y + 35);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#584239';
      ctx.font = '14px sans-serif';
      const namesText = block.members.map((m) => m.name).join(', ');
      wrapText(ctx, namesText, x + 16, y + 72, cardWidth - 32, 20, 3);
    });
  }

  canvas.toBlob((blob) => {
    if (blob) {
      triggerDownload(blob, buildFilename(shift, team, 'png'));
    }
  }, 'image/png');
}

export function triggerPdfPrint(): void {
  window.print();
}

function buildFilename(shift: string, team: string, ext: string): string {
  const slug = `${shift}-${team}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-');
  return `hospital-orange-escala-${slug}.${ext}`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): void {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;

  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line}...`, x, y);
        return;
      }
      ctx.fillText(line, x, y);
      line = words[n];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
  }
}
