interface BadgeData {
  label: string;
  variant:
    | "success"
    | "warning"
    | "primary"
    | "secondary"
    | "destructive"
    | "default";
}

export type Status =
  | "ACTIVE"
  | "LOANED"
  | "MAINTENANCE"
  | "DISABLED"
  | "BLOCKED"
  | "CREATED"
  | "LONOTSIGNED"
  | "RTNOTSIGNED"
  | "PAUSED"
  | "FINISHED"
  | "PENDING"
  | "PROCESSING"
  | "FAILED"
  | "DRAFT";

export function getStatusMapping(
  status: Status,
  type: "ABD" | "Asset" | "Loan" | "Report"
): BadgeData {
  
  if (status == "ACTIVE") {
    if (type == "Asset") {
      return { label: "Em estoque", variant: "success" };
    } else if (type == "Loan") {
      return { label: "Emprestado", variant: "success" };
    }
  }

  const statusMappings: Record<Status, BadgeData> = {
    ACTIVE: { label: "Ativo", variant: "success" },
    LOANED: { label: "Emprestado", variant: "success" },
    MAINTENANCE: { label: "Manutenção", variant: "primary" },
    DISABLED: { label: "Desabilitado", variant: "destructive" },
    BLOCKED: { label: "Bloqueado", variant: "destructive" },
    CREATED: { label: "Criado", variant: "default" },
    LONOTSIGNED: { label: "Empréstimo (*)", variant: "primary" },
    RTNOTSIGNED: { label: "Devolução (*)", variant: "primary" },
    PAUSED: { label: "Pausado", variant: "warning" },
    FINISHED: { label: "Finalizado", variant: "secondary" },
    PENDING: { label: "Pendente", variant: "secondary" },
    PROCESSING: { label: "Processando", variant: "warning" },
    FAILED: { label: "Falhou", variant: "destructive" },
    DRAFT: { label: "Rascunho", variant: "default" }
  };

  return statusMappings[status] || { label: "Unknown", variant: "secondary" };
}
