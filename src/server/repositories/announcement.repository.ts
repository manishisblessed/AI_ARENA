import { db } from "@/lib/db";

export class AnnouncementRepository {
  async list(includeInactive = true) {
    return db.platformAnnouncement.findMany({
      where: includeInactive ? undefined : { active: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(data: {
    title: string;
    message: string;
    active?: boolean;
    createdBy?: string;
  }) {
    return db.platformAnnouncement.create({ data });
  }

  async update(
    id: string,
    data: { title?: string; message?: string; active?: boolean }
  ) {
    return db.platformAnnouncement.update({ where: { id }, data });
  }

  async delete(id: string) {
    return db.platformAnnouncement.delete({ where: { id } });
  }
}

export const announcementRepository = new AnnouncementRepository();
