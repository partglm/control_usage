import { UUID } from "crypto";
import { Router, type Express } from "express";

export interface ServiceConfig  {
  enabled: boolean;
  name: string;
};

export type RoleName = "server_manager" | "devices" | "server"

export type ServerConfig = {
  dirname: string;
  
  server: {
    host: string;
    port: number;
  };

  role: {
    name: RoleName;
    host: string;
    port: number;
  };

  manager: {
    name: string;
    refreshInterval: number;
  };

  services: Record<string, ServiceConfig>;
};

export interface Service extends ServiceConfig {
  api: Router,
  app: Express
}

import { promisify } from "util";
import { execFile } from "child_process";
const execFileAsync = promisify(execFile);

export async function powershell(command: string): Promise<any> {
  try {
      const { stdout } = await execFileAsync(
          "powershell.exe",
          [
              "-NoProfile",
              "-NonInteractive",
              "-ExecutionPolicy",
              "Bypass",
              "-Command",
              command
          ],
          {
              windowsHide: true,
              maxBuffer: 50 * 1024 * 1024
          }
      );
      if (!stdout.trim()) {
          return null;
      }
      try {
          return JSON.parse(stdout);
      } catch {
          return stdout.trim();
      }
  } catch {
      return null;
  }
}

export type listServices = {name: string, params: ServiceConfig}[]

export type DataDevices = {
  name: string
  uuid: UUID
  time_last_refresh: string
  information: any
}

export type ListDevices = {
  uuid: UUID,
  name: string,
  status: boolean
  time_last_refresh: number
}[]

export type DataService = {
  service: string
  time_last_refresh: number
  information: any
}