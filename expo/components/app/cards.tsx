import { router } from "expo-router";
import { Pressable, View } from "react-native";

import { coach as findCoach, skill as findSkill, topRank, type Coach, type Skill } from "@/lib/app/data";
import { clock, fa, grouped, relativeDay } from "@/lib/app/fa";
import { rankIndex } from "@/lib/app/levels";
import { useStore, type Session } from "@/lib/app/store";
import { useThemeColors } from "@/lib/theme";

import { Avatar, Icon, RankLadder, RankTag, Row, Stars, T } from "./ui";

/** A coach as a card in a shelf: the person first, then what they teach and what half an hour costs. */
export function CoachCard({ coach }: { coach: Coach }) {
  const first = findSkill(Object.keys(coach.skills)[0]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${coach.name}، ${first?.title ?? ""}`}
      onPress={() => router.push(`/coach/${coach.id}`)}
      className="w-[156px] rounded-card bg-card p-inset active:opacity-80"
    >
      <View className="flex-row items-start justify-between">
        <Avatar name={coach.name} size={52} online={coach.online} />
        <RankLadder rank={topRank(coach)} size={18} />
      </View>
      <T className="mt-item font-fab text-[15px]">{coach.name}</T>
      <T className="mt-inline text-[13px] text-muted-foreground" numberOfLines={1}>
        {first?.title}
      </T>
      <View className="mt-item flex-row items-center justify-between">
        <Stars value={coach.rating} />
        <T className="text-[13px] text-muted-foreground">
          <T className="font-fab text-[13px] text-foreground">{grouped(coach.price / 1000)}</T> هزار
        </T>
      </View>
    </Pressable>
  );
}

export function CoachRow({ coach, last, skillId }: { coach: Coach; last?: boolean; skillId?: string }) {
  const id = skillId ?? Object.keys(coach.skills)[0];
  return (
    <Row
      onPress={() => router.push(`/coach/${coach.id}`)}
      leading={<Avatar name={coach.name} size={44} online={coach.online} />}
      title={coach.name}
      detail={coach.headline}
      last={last}
      trailing={
        <View className="items-end gap-inline">
          <Stars value={coach.rating} />
          <RankLadder rank={coach.skills[id] ?? topRank(coach)} size={12} />
        </View>
      }
    />
  );
}

export function SkillRow({ skill, last }: { skill: Skill; last?: boolean }) {
  const colors = useThemeColors();
  const xp = useStore((s) => s.xp[skill.id] ?? 0);
  return (
    <Row
      onPress={() => router.push(`/skill/${skill.id}`)}
      leading={
        <View className="h-[44px] w-[44px] items-center justify-center rounded-control bg-secondary">
          <Icon name={skill.icon} android={skill.android} size={22} color={colors.primary} />
        </View>
      }
      title={skill.title}
      detail={`${grouped(skill.learners)} یادگیرنده`}
      last={last}
      trailing={
        xp > 0 ? (
          <RankTag rank={rankIndex(xp)} />
        ) : (
          <View className="flex-row items-center gap-inline">
            <Icon name="chart.line.uptrend.xyaxis" size={14} color={colors.live} />
            <T className="font-fam text-[13px] text-live">{fa(skill.trend)}٪</T>
          </View>
        )
      }
    />
  );
}

const STATUS: Record<Session["status"], string> = { scheduled: "رزرو شده", live: "در حال برگزاری", awaiting: "منتظر تأیید تو", done: "انجام شد", cancelled: "لغو شد" };

/** Where a session's tap leads: the room while it runs, the receipt once it ended. */
export function openSession(s: Session) {
  if (s.status === "awaiting" || s.status === "done") router.push(`/summary/${s.id}`);
  else if (s.status !== "cancelled") router.push(`/session/${s.id}`);
}

export function SessionRow({ session, last }: { session: Session; last?: boolean }) {
  const colors = useThemeColors();
  const partner = findCoach(session.partnerId);
  const name = partner?.name ?? (session.partnerId === "l1" ? "سارا محمدی" : session.partnerId === "l2" ? "امیرحسین کاوه" : "نازنین فتحی");
  const title = findSkill(session.skillId)?.title ?? "";
  const live = session.status === "live" || session.status === "awaiting";
  return (
    <Row
      onPress={session.status === "cancelled" ? undefined : () => openSession(session)}
      leading={<Avatar name={name} size={44} />}
      title={`${title} ${session.role === "teach" ? "· تدریس" : ""}`.trim()}
      detail={`${name}، ${relativeDay(session.at)} ${clock(session.at)}`}
      last={last}
      trailing={
        session.status === "done" && session.quality !== undefined ? (
          <View className="items-end">
            <T className="font-fab text-[15px]" style={{ fontVariant: ["tabular-nums"] }}>
              {fa(session.quality)}
            </T>
            <T className="text-[11px] text-muted-foreground">کیفیت</T>
          </View>
        ) : (
          <T className="font-fam text-[13px]" style={{ color: live ? colors.live : colors.mutedForeground }}>
            {STATUS[session.status]}
          </T>
        )
      }
    />
  );
}
