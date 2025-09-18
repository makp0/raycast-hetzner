import { open, showToast, Toast } from "@raycast/api";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

/**
 * Attach VS Code via Remote-SSH.
 * @param host The SSH host alias (from ~/.ssh/config) or hostname/IP.
 * @param path Optional remote path to open.
 */
export async function attachVSCodeRemote(host: string, path?: string) {
  try {
    const encodedHost = encodeURIComponent(host);
    const encodedPath = path ? path.split("/").map(encodeURIComponent).join("/") : "";
    const uri = `vscode://vscode-remote/ssh-remote+root@${encodedHost}${encodedPath ? `/${encodedPath}` : ""}`;

    // Ff hetzner server is recreated with the same IP, a thumbprint mismatch occurs. This removes the old entry from the known_hosts file.
    await execAsync(`ssh-keygen -R "${host}"`).catch(() => {});

    await open(uri);
  } catch (e) {
    await showToast(Toast.Style.Failure, "Failed to attach VS Code", String(e));
  }
}
