import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReleaseNotice } from "@/components/release-notice";
import { CURRENT_RELEASE } from "@/domain/releases";
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase/client", () => ({ browserClient: () => ({ rpc }) }));
beforeEach(() => { vi.clearAllMocks(); });
describe("aviso da versão", () => {
  it("explica as novidades e fecha somente após salvar a leitura", async () => {
    rpc.mockResolvedValue({ error: null });
    render(<ReleaseNotice initialRead={false} />);
    expect(screen.getByText(/Riscar números soma apenas no desafio/)).toBeVisible();
    expect(screen.getByText(/A raposinha chegou/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Entendi" }));
    await waitFor(() => expect(screen.queryByRole("button")).not.toBeInTheDocument());
    expect(rpc).toHaveBeenCalledWith("dismiss_app_announcement", { notice_version: CURRENT_RELEASE });
  });
  it("mantém o aviso e permite tentar novamente quando a gravação falha", async () => {
    rpc.mockResolvedValue({ error: { code: "network" } });
    render(<ReleaseNotice initialRead={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Entendi" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível marcar");
    expect(screen.getByRole("button", { name: "Entendi" })).toBeEnabled();
  });
  it("não reapresenta a versão já lida", () => {
    const { container } = render(<ReleaseNotice initialRead={true} />);
    expect(container).toBeEmptyDOMElement();
    expect(rpc).not.toHaveBeenCalled();
  });
});
