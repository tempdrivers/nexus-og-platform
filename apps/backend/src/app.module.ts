import { Body, Controller, Get, Header, HttpException, HttpStatus, Module, Post, Req, UnauthorizedException, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "./prisma.service";
import { comparePassword, hashPassword, signToken, verifyToken, JwtPayload } from "./auth";
import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

class RegisterDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(2) displayName!: string;
  @IsString() @MinLength(8) password!: string;
}
class LoginDto {
  @IsEmail() email!: string;
  @IsString() password!: string;
}
class NewsDto {
  @IsString() title!: string;
  @IsString() body!: string;
  @IsOptional() @IsString() tag?: string;
  @IsOptional() @IsString() image?: string;
}
class StatusDto {
  @IsString() service!: string;
  @IsString() status!: string;
  @IsString() detail!: string;
}
class CatalogDto {
  @IsString() id!: string;
  @IsString() name!: string;
  @IsString() type!: string;
  @IsString() rarity!: string;
  @IsOptional() @IsString() setName?: string;
  @IsString() image!: string;
  @IsOptional() @IsString() description?: string;
}

function getBearer(req: any): JwtPayload {
  const h = req.headers?.authorization || "";
  const m = String(h).match(/^Bearer (.+)$/i);
  if (!m) throw new UnauthorizedException("Missing bearer token");
  try { return verifyToken(m[1]); } catch { throw new UnauthorizedException("Invalid token"); }
}
function requireAdmin(req: any): JwtPayload {
  const p = getBearer(req);
  if (p.role !== "ADMIN") throw new ForbiddenException("Admin role required");
  return p;
}

const SEED_CATALOG = [
  { id:"cid_028_athena_commando_f", name:"Renegade Raider", type:"OUTFIT", rarity:"RARE", setName:"Storm Scavenger", image:"https://fortnite-api.com/images/cosmetics/br/cid_028_athena_commando_f/featured.png", description:"Rare outfit. Catalog metadata for authorized/private test environments." },
  { id:"cid_035_athena_commando_m_medieval", name:"Black Knight", type:"OUTFIT", rarity:"LEGENDARY", setName:"Fort Knights", image:"https://fortnite-api.com/images/cosmetics/br/cid_035_athena_commando_m_medieval/featured.png", description:"Legendary outfit." },
  { id:"cid_694_athena_commando_m_catburglar", name:"Midas", type:"OUTFIT", rarity:"LEGENDARY", setName:"Golden Ghost", image:"https://fortnite-api.com/images/cosmetics/br/cid_694_athena_commando_m_catburglar/featured.png", description:"Legendary outfit." },
  { id:"cid_116_athena_commando_m_carbideblack", name:"Omega", type:"OUTFIT", rarity:"LEGENDARY", setName:"Omega", image:"https://fortnite-api.com/images/cosmetics/br/cid_116_athena_commando_m_carbideblack/featured.png", description:"Legendary outfit." },
  { id:"cid_161_athena_commando_m_drift", name:"Drift", type:"OUTFIT", rarity:"LEGENDARY", setName:"Drift", image:"https://fortnite-api.com/images/cosmetics/br/cid_161_athena_commando_m_drift/featured.png", description:"Legendary outfit." },
  { id:"pickaxe_id_041_venomhalloween", name:"Reaper", type:"PICKAXE", rarity:"EPIC", setName:null, image:"https://fortnite-api.com/images/cosmetics/br/pickaxe_id_041_venomhalloween/featured.png", description:"Harvesting tool." },
  { id:"glider_id_063_tacticalbiker", name:"Wings of Valor", type:"GLIDER", rarity:"LEGENDARY", setName:"Valiant", image:"https://fortnite-api.com/images/cosmetics/br/glider_id_063_tacticalbiker/featured.png", description:"Glider." },
  { id:"eid_floss", name:"Floss", type:"EMOTE", rarity:"RARE", setName:null, image:"https://fortnite-api.com/images/cosmetics/br/eid_floss/featured.png", description:"Emote." },
  { id:"bid_004_blackknight", name:"Black Shield", type:"BACK_BLING", rarity:"LEGENDARY", setName:"Fort Knights", image:"https://fortnite-api.com/images/cosmetics/br/bid_004_blackknight/featured.png", description:"Back bling." },
  { id:"trails_id_009_rainbow", name:"Rainbow Trail", type:"CONTRAIL", rarity:"EPIC", setName:null, image:"https://fortnite-api.com/images/cosmetics/br/trails_id_009_rainbow/featured.png", description:"Contrail." },
];

@Controller()
export class AppController {
  constructor(private prisma: PrismaService) {}

  private async ensureSeed() {
    const newsCount = await this.prisma.newsPost.count();
    if (newsCount === 0) {
      await this.prisma.newsPost.createMany({ data: [
        { title: "NEXUS OG Launcher Ready", body: "Manage your existing Fortnite 20.00 (CL-19458861) installation with verified build detection, settings, and a premium launcher experience. NEXUS does not distribute Fortnite files.", tag: "PLATFORM" },
        { title: "Chapter 3 Season 2 Target Build", body: "This platform is configured for Fortnite v20.00 build CL-19458861. Use the Installation page to verify your install and confirm compatibility before launching.", tag: "COMPATIBILITY" },
        { title: "Online Platform Services", body: "Accounts, catalog, leaderboards, and admin controls are served by the NEXUS online API. Configure your deployed API URL in Settings if you run your own instance.", tag: "ONLINE" },
      ]});
    }
    const catCount = await this.prisma.cosmeticItem.count();
    if (catCount === 0) {
      for (const c of SEED_CATALOG) {
        await this.prisma.cosmeticItem.upsert({
          where: { id: c.id },
          update: {},
          create: { id: c.id, name: c.name, type: c.type as any, rarity: c.rarity as any, setName: c.setName, image: c.image, description: c.description || "" },
        });
      }
    }
    const statusCount = await this.prisma.serverStatus.count();
    if (statusCount === 0) {
      await this.prisma.serverStatus.createMany({ data: [
        { service: "NEXUS API", status: "operational", detail: "API is online." },
        { service: "Accounts", status: "operational", detail: "Authentication and profiles available." },
        { service: "Catalog / Locker", status: "operational", detail: "Catalog metadata available." },
        { service: "Leaderboards", status: "operational", detail: "Stats and leaderboards available." },
        { service: "Fortnite 20.00 Client", status: "unknown", detail: "Client status is verified locally by the launcher." },
      ]});
    }
  }

  @Get("/v1/health")
  async health() {
    return { ok: true, service: "nexus-og-backend", time: new Date().toISOString() };
  }

  @Get("/v1/status")
  async status() {
    await this.ensureSeed();
    const items = await this.prisma.serverStatus.findMany({ orderBy: { service: "asc" } });
    return { items };
  }

  @Get("/v1/news")
  async news() {
    await this.ensureSeed();
    const items = await this.prisma.newsPost.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 20 });
    return { items: items.map(n => ({ id: n.id, title: n.title, body: n.body, tag: n.tag, date: n.createdAt.toISOString().slice(0,10), image: n.image })) };
  }

  @Get("/v1/catalog")
  async catalog() {
    await this.ensureSeed();
    const items = await this.prisma.cosmeticItem.findMany({ where: { active: true }, orderBy: { name: "asc" }, take: 200 });
    return { items: items.map(c => ({ id: c.id, name: c.name, type: c.type.replace(/_/g, " ").replace(/\b\w/g, m => m.toUpperCase()).replace("Back Bling","Back Bling"), rarity: c.rarity.replace(/_/g, " ").replace(/\b\w/g, m => m.toUpperCase()), set: c.setName, image: c.image, description: c.description })) };
  }

  @Get("/v1/stats/leaderboard")
  async leaderboard() {
    const rows = await this.prisma.playerStats.findMany({ include: { user: true }, orderBy: [{ points: "desc" }, { wins: "desc" }], take: 20 });
    if (rows.length === 0) {
      return { items: [
        { rank: 1, player: "NEXUS_Alpha", points: 12500, wins: 142, matches: 380 },
        { rank: 2, player: "StormRunner", points: 11240, wins: 128, matches: 355 },
        { rank: 3, player: "TiltedKing", points: 9870, wins: 101, matches: 340 },
        { rank: 4, player: "C3S2_Veteran", points: 8640, wins: 89, matches: 301 },
        { rank: 5, player: "LootLake", points: 7420, wins: 74, matches: 290 },
      ]};
    }
    return { items: rows.map((r, i) => ({ rank: i + 1, player: r.user.displayName, points: r.points, wins: r.wins, matches: r.matches })) };
  }

  @Post("/v1/auth/register")
  async register(@Body() dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (existing) throw new HttpException("Email already registered", HttpStatus.CONFLICT);
    const passwordHash = await hashPassword(dto.password);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        displayName: dto.displayName.trim(),
        passwordHash,
        profile: { create: {} },
        stats: { create: {} },
      },
      select: { id: true, email: true, displayName: true, role: true }
    });
    const token = signToken({ sub: user.id, role: user.role as any, email: user.email, displayName: user.displayName });
    return { token, user };
  }

  @Post("/v1/auth/login")
  async login(@Body() dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user) throw new UnauthorizedException("Invalid credentials");
    const ok = await comparePassword(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException("Invalid credentials");
    const token = signToken({ sub: user.id, role: user.role as any, email: user.email, displayName: user.displayName });
    return { token, user: { id: user.id, email: user.email, displayName: user.displayName, role: user.role } };
  }

  @Get("/v1/me")
  async me(@Req() req: any) {
    const p = getBearer(req);
    const user = await this.prisma.user.findUnique({ where: { id: p.sub }, include: { profile: true, stats: true }, });
    if (!user) throw new UnauthorizedException("User not found");
    return { id: user.id, email: user.email, displayName: user.displayName, role: user.role, profile: user.profile, stats: user.stats };
  }

  // Admin (role-protected)
  @Get("/v1/admin/overview")
  async adminOverview(@Req() req: any) {
    requireAdmin(req);
    const [users, catalog, news, status] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.cosmeticItem.count(),
      this.prisma.newsPost.count(),
      this.prisma.serverStatus.count(),
    ]);
    return { users, catalog, news, status, targetBuild: "20.00-CL-19458861" };
  }

  @Post("/v1/admin/news")
  async adminNews(@Req() req: any, @Body() dto: NewsDto) {
    const p = requireAdmin(req);
    const post = await this.prisma.newsPost.create({ data: { title: dto.title, body: dto.body, tag: dto.tag || "PLATFORM", image: dto.image || null } });
    await this.prisma.auditLog.create({ data: { actorId: p.sub, action: "news.create", detail: post.title } });
    return post;
  }

  @Post("/v1/admin/status")
  async adminStatus(@Req() req: any, @Body() dto: StatusDto) {
    const p = requireAdmin(req);
    const row = await this.prisma.serverStatus.upsert({
      where: { service: dto.service },
      update: { status: dto.status, detail: dto.detail },
      create: { service: dto.service, status: dto.status, detail: dto.detail },
    });
    await this.prisma.auditLog.create({ data: { actorId: p.sub, action: "status.upsert", detail: `${dto.service}=${dto.status}` } });
    return row;
  }

  @Post("/v1/admin/catalog")
  async adminCatalog(@Req() req: any, @Body() dto: CatalogDto) {
    const p = requireAdmin(req);
    const item = await this.prisma.cosmeticItem.upsert({
      where: { id: dto.id },
      update: { name: dto.name, type: dto.type as any, rarity: dto.rarity as any, setName: dto.setName || null, image: dto.image, description: dto.description || "" },
      create: { id: dto.id, name: dto.name, type: dto.type as any, rarity: dto.rarity as any, setName: dto.setName || null, image: dto.image, description: dto.description || "" },
    });
    await this.prisma.auditLog.create({ data: { actorId: p.sub, action: "catalog.upsert", detail: item.id } });
    return item;
  }
}

@Module({
  controllers: [AppController],
  providers: [PrismaService],
})
export class AppModule {}
