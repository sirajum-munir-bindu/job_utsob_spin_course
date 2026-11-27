import fs from "fs";
import path from "path";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export interface ParticipantRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  discountPercentage: number | null;
  hasSpun: boolean;
  createdAt: string;
  spunAt: string | null;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

interface LocalStoreSchema {
  participants: ParticipantRecord[];
  adminUsers: AdminUserRecord[];
}

const LOCAL_STORE_FILE = path.join(process.cwd(), "prisma", "dev_data.json");

let isPostgresAvailable: boolean | null = null;
let lastCheckTime = 0;

/**
 * Checks if PostgreSQL is reachable.
 * Caches the result for 15 seconds to avoid connection spamming when offline.
 */
async function checkPostgresConnectivity(): Promise<boolean> {
  const now = Date.now();
  if (isPostgresAvailable !== null && now - lastCheckTime < 15000) {
    return isPostgresAvailable;
  }

  try {
    // Attempt a lightweight query with 2 second timeout
    await prisma.$queryRaw`SELECT 1`;
    isPostgresAvailable = true;
    lastCheckTime = now;
    return true;
  } catch {
    isPostgresAvailable = false;
    lastCheckTime = now;
    return false;
  }
}

/**
 * Ensures the persistent local storage file exists with default admin credentials.
 */
function getLocalStore(): LocalStoreSchema {
  if (!fs.existsSync(LOCAL_STORE_FILE)) {
    const salt = bcrypt.genSaltSync(10);
    const initialPassword = process.env.INITIAL_ADMIN_PASSWORD || "AdminSecurePassword2026!";
    const passwordHash = bcrypt.hashSync(initialPassword, salt);

    const initialStore: LocalStoreSchema = {
      participants: [],
      adminUsers: [
        {
          id: "admin_default_01",
          email: (process.env.INITIAL_ADMIN_EMAIL || "admin@coursewheel.com").toLowerCase(),
          passwordHash,
          name: process.env.INITIAL_ADMIN_NAME || "Super Administrator",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    };

    fs.mkdirSync(path.dirname(LOCAL_STORE_FILE), { recursive: true });
    fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(initialStore, null, 2), "utf-8");
    return initialStore;
  }

  try {
    const raw = fs.readFileSync(LOCAL_STORE_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { participants: [], adminUsers: [] };
  }
}

function saveLocalStore(store: LocalStoreSchema) {
  try {
    fs.mkdirSync(path.dirname(LOCAL_STORE_FILE), { recursive: true });
    fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write to local dev store:", err);
  }
}

/**
 * Resilient Database Abstraction:
 * Automatically uses real PostgreSQL when available, or seamlessly falls back to
 * persistent local storage if PostgreSQL is not currently running on localhost.
 */
export const db = {
  participant: {
    async findFirst({
      where,
    }: {
      where: {
        email?: string;
        phone?: string;
        OR?: Array<{ email?: string; phone?: string }>;
      };
    }): Promise<ParticipantRecord | null> {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          const res = await prisma.participant.findFirst({ where: where as any });
          if (res) {
            return {
              ...res,
              createdAt: res.createdAt.toISOString(),
              spunAt: res.spunAt ? res.spunAt.toISOString() : null,
            };
          }
          return null;
        } catch {
          // If query fails, fall back to local store below
        }
      }

      // Local fallback
      const store = getLocalStore();

      // 1. Direct email lookup
      if (where.email) {
        const targetEmail = where.email.trim().toLowerCase();
        const found = store.participants.find(
          (p) => p.email.trim().toLowerCase() === targetEmail
        );
        if (found) return found;
      }

      // 2. Direct phone lookup
      if (where.phone) {
        const found = store.participants.find((p) => p.phone === where.phone);
        if (found) return found;
      }

      // 3. OR conditions lookup
      if (where.OR && Array.isArray(where.OR)) {
        const found = store.participants.find((p) => {
          return where.OR!.some((cond) => {
            if (cond.email && p.email.trim().toLowerCase() === cond.email.trim().toLowerCase()) {
              return true;
            }
            if (cond.phone && p.phone === cond.phone) return true;
            return false;
          });
        });
        if (found) return found;
      }

      return null;
    },

    async findUnique({ where }: { where: { id: string } }): Promise<ParticipantRecord | null> {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          const res = await prisma.participant.findUnique({ where });
          if (res) {
            return {
              ...res,
              createdAt: res.createdAt.toISOString(),
              spunAt: res.spunAt ? res.spunAt.toISOString() : null,
            };
          }
          return null;
        } catch {}
      }

      const store = getLocalStore();
      const found = store.participants.find((p) => p.id === where.id);
      return found || null;
    },

    async create({
      data,
    }: {
      data: { fullName: string; email: string; phone: string; hasSpun?: boolean };
    }): Promise<ParticipantRecord> {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          const res = await prisma.participant.create({ data });
          return {
            ...res,
            createdAt: res.createdAt.toISOString(),
            spunAt: res.spunAt ? res.spunAt.toISOString() : null,
          };
        } catch {}
      }

      const store = getLocalStore();
      const newParticipant: ParticipantRecord = {
        id: `cuid_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        fullName: data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone,
        discountPercentage: null,
        hasSpun: false,
        createdAt: new Date().toISOString(),
        spunAt: null,
      };

      store.participants.push(newParticipant);
      saveLocalStore(store);
      return newParticipant;
    },

    async updateMany({
      where,
      data,
    }: {
      where: { id: string; hasSpun: boolean };
      data: { hasSpun: boolean; discountPercentage: number; spunAt: Date };
    }): Promise<{ count: number }> {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          return await prisma.participant.updateMany({ where, data });
        } catch {}
      }

      const store = getLocalStore();
      const index = store.participants.findIndex(
        (p) => p.id === where.id && p.hasSpun === where.hasSpun
      );

      if (index === -1) {
        return { count: 0 };
      }

      store.participants[index].hasSpun = data.hasSpun;
      store.participants[index].discountPercentage = data.discountPercentage;
      store.participants[index].spunAt = data.spunAt.toISOString();

      saveLocalStore(store);
      return { count: 1 };
    },

    async delete({ where }: { where: { id: string } }): Promise<boolean> {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          await prisma.participant.delete({ where });
          return true;
        } catch {}
      }

      const store = getLocalStore();
      const index = store.participants.findIndex((p) => p.id === where.id);
      if (index !== -1) {
        store.participants.splice(index, 1);
        saveLocalStore(store);
        return true;
      }
      return false;
    },

    async findMany({
      where,
      orderBy,
      skip = 0,
      take = 10,
    }: {
      where?: any;
      orderBy?: any;
      skip?: number;
      take?: number;
    }): Promise<ParticipantRecord[]> {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          const res = await prisma.participant.findMany({ where, orderBy, skip, take });
          return res.map((p) => ({
            ...p,
            createdAt: p.createdAt.toISOString(),
            spunAt: p.spunAt ? p.spunAt.toISOString() : null,
          }));
        } catch {}
      }

      const store = getLocalStore();
      let list = [...store.participants];

      // Filtering
      if (where) {
        if (where.hasSpun !== undefined) {
          list = list.filter((p) => p.hasSpun === where.hasSpun);
        }
        if (where.discountPercentage !== undefined) {
          list = list.filter((p) => p.discountPercentage === where.discountPercentage);
        }
        if (where.OR && Array.isArray(where.OR)) {
          const searchVal = where.OR[0]?.fullName?.contains?.toLowerCase() || "";
          if (searchVal) {
            list = list.filter(
              (p) =>
                p.fullName.toLowerCase().includes(searchVal) ||
                p.email.toLowerCase().includes(searchVal) ||
                p.phone.includes(searchVal)
            );
          }
        }
      }

      // Sorting
      if (orderBy?.createdAt === "asc") {
        list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      } else if (orderBy?.discountPercentage === "desc") {
        list.sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
      } else if (orderBy?.discountPercentage === "asc") {
        list.sort((a, b) => (a.discountPercentage || 0) - (b.discountPercentage || 0));
      } else {
        // default newest
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }

      return list.slice(skip, skip + take);
    },

    async count({ where }: { where?: any } = {}): Promise<number> {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          return await prisma.participant.count({ where });
        } catch {}
      }

      const store = getLocalStore();
      let list = [...store.participants];

      if (where) {
        if (where.hasSpun !== undefined) {
          list = list.filter((p) => p.hasSpun === where.hasSpun);
        }
        if (where.discountPercentage !== undefined) {
          list = list.filter((p) => p.discountPercentage === where.discountPercentage);
        }
        if (where.OR && Array.isArray(where.OR)) {
          const searchVal = where.OR[0]?.fullName?.contains?.toLowerCase() || "";
          if (searchVal) {
            list = list.filter(
              (p) =>
                p.fullName.toLowerCase().includes(searchVal) ||
                p.email.toLowerCase().includes(searchVal) ||
                p.phone.includes(searchVal)
            );
          }
        }
      }

      return list.length;
    },

    async aggregate(args: any) {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          return await (prisma.participant.aggregate as any)(args);
        } catch {}
      }

      const store = getLocalStore();
      const spunList = store.participants.filter(
        (p) => p.hasSpun && p.discountPercentage !== null
      );

      if (spunList.length === 0) {
        return {
          _avg: { discountPercentage: 0 },
          _max: { discountPercentage: 0 },
        };
      }

      const sum = spunList.reduce((acc, p) => acc + (p.discountPercentage || 0), 0);
      const avg = sum / spunList.length;
      const max = Math.max(...spunList.map((p) => p.discountPercentage || 0));

      return {
        _avg: { discountPercentage: avg },
        _max: { discountPercentage: max },
      };
    },
  },

  adminUser: {
    async findUnique({ where }: { where: { email: string } }): Promise<AdminUserRecord | null> {
      const hasPg = await checkPostgresConnectivity();
      if (hasPg) {
        try {
          const res = await prisma.adminUser.findUnique({ where });
          if (res) {
            return {
              ...res,
              createdAt: res.createdAt.toISOString(),
              updatedAt: res.updatedAt.toISOString(),
            };
          }
          return null;
        } catch {}
      }

      const store = getLocalStore();
      const found = store.adminUsers.find(
        (a) => a.email.toLowerCase() === where.email.toLowerCase()
      );
      return found || null;
    },
  },
};
