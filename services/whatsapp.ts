
// WhatsApp: gestão de leads e prospecção 1 a 1. Sem disparo automático/massivo:
// o app só prepara texto, abre wa.me para o René enviar e registra o resultado.
import { listRows, insertRow, updateRow } from './supabase';

export interface WhatsAppFollowUp {
  id: string; lead_id: string | null; name: string; phone: string; origin: string;
  template_key: string; message: string; status: string;
  next_action: string | null; next_action_at: string | null;
  sent_at: string | null; replied_at: string | null; created_at: string;
}

export const WA_TEMPLATES: { key: string; label: string; text: (name: string) => string }[] = [
  { key: 'primeiro_contato', label: 'Primeiro contato (lead novo)', text: (n) => `Olá, ${n}, tudo bem? Aqui é o René, corretor na Zona Sul de São Paulo. Vi seu interesse e posso te enviar os detalhes e uma simulação sem compromisso. Você procura para morar ou investir? — René` },
  { key: 'followup_sem_resposta', label: 'Follow-up sem resposta', text: (n) => `Olá, ${n}, aqui é o René. Passando para saber se ainda faz sentido eu te enviar opções na Zona Sul dentro do que você procura. Se preferir, agendamos uma visita rápida esta semana. — René` },
  { key: 'visita', label: 'Convite para visita', text: (n) => `Olá, ${n}, aqui é o René. Consigo agendar sua visita com calma e já levar a simulação pronta. Qual dia e horário funcionam melhor para você? — René` },
  { key: 'proposta', label: 'Retorno de proposta', text: (n) => `Olá, ${n}, aqui é o René. Conseguiu analisar a proposta? Posso ajustar o fluxo dentro das regras e te mostrar o cenário final antes de qualquer decisão. — René` },
  { key: 'proprietario_permuta', label: 'Proprietário / permuta', text: (n) => `Olá, ${n}, aqui é o René, corretor na Zona Sul. Trabalho com uma alternativa para proprietários com imóvel parado gerando condomínio e IPTU: avaliar permuta em lançamento, sem compromisso e com simulação antes de decidir. Posso te explicar em 2 minutos? — René` },
  { key: 'reativacao', label: 'Reativação', text: (n) => `Olá, ${n}, aqui é o René. Faz um tempo que conversamos sobre imóvel na Zona Sul. Surgiram condições novas e lembrei de você. Quer que eu te envie uma atualização rápida? — René` },
];

export const waPhone = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return d.startsWith('55') ? d : `55${d}`;
};
export const waLink = (phone: string, message: string) =>
  `https://wa.me/${waPhone(phone)}?text=${encodeURIComponent(message)}`;

export const listWhatsAppQueue = () =>
  listRows<WhatsAppFollowUp>('whatsapp_followups', 'select=*&order=next_action_at.asc.nullslast,created_at.desc');

export const addWhatsAppFollowUp = (name: string, phone: string, origin: string, templateKey: string, leadId?: string) => {
  const t = WA_TEMPLATES.find((x) => x.key === templateKey) || WA_TEMPLATES[0];
  return insertRow('whatsapp_followups', {
    lead_id: leadId || null, name, phone, origin: origin || 'manual',
    template_key: t.key, message: t.text(name.split(' ')[0]), status: 'queued',
    next_action: 'Enviar WhatsApp 1 a 1', next_action_at: new Date().toISOString(),
  });
};

export async function setWhatsAppStatus(item: WhatsAppFollowUp, status: string): Promise<void> {
  const now = new Date().toISOString();
  const patch: Record<string, unknown> = { status };
  if (status === 'sent') { patch.sent_at = now; patch.next_action = 'Aguardar resposta e fazer follow-up'; patch.next_action_at = new Date(Date.now() + 2 * 864e5).toISOString(); }
  if (status === 'replied') { patch.replied_at = now; patch.next_action = 'Qualificar e agendar visita/ligação'; patch.next_action_at = now; }
  if (status === 'no_reply') { patch.next_action = 'Novo follow-up ou reativação'; patch.next_action_at = new Date(Date.now() + 7 * 864e5).toISOString(); }
  if (status === 'opt_out') { patch.next_action = null; patch.next_action_at = null; }
  await updateRow('whatsapp_followups', item.id, patch);
  if (status === 'opt_out' && item.lead_id) await updateRow('leads', item.lead_id, { opt_out: true }).catch(() => null);
  if (item.lead_id) await updateRow('leads', item.lead_id, { last_touch_at: now, next_step: patch.next_action, next_step_at: patch.next_action_at }).catch(() => null);
}

export const setWhatsAppNextAction = (id: string, nextAction: string, date: string) =>
  updateRow('whatsapp_followups', id, { next_action: nextAction || null, next_action_at: date ? new Date(date + 'T12:00:00').toISOString() : null });
