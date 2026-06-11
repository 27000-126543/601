import { useGameStore } from '@/store'
import { Shield, Building2, Radio, Users, Circle, ArrowUp, Gem, Star } from 'lucide-react'
import { useState } from 'react'

function UpgradeReqs({ reqs, onContribute }: { reqs: { material: string; required: number; current: number }[]; onContribute: (material: string) => void }) {
  return (
    <div className="space-y-2">
      {reqs.map((req) => {
        const pct = Math.min((req.current / req.required) * 100, 100)
        const full = req.current >= req.required
        return (
          <div key={req.material}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1 text-slate-300">
                <Gem className="w-3 h-3 text-arcane-400" />
                {req.material}
              </span>
              <span className="font-mono text-slate-400">
                {req.current}/{req.required}
              </span>
            </div>
            <div className="progress-bar">
              <div
                className={`progress-fill ${full ? 'bg-emerald-500' : 'bg-arcane-500'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <button
              onClick={() => onContribute(req.material)}
              disabled={full}
              className={`magic-btn mt-1 text-xs px-3 py-1 ${full ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              贡献
            </button>
          </div>
        )
      })}
    </div>
  )
}

function JointPostOfficeCard({ po, onContribute }: { po: { id: string; level: number; speedBonus: number; deliveryBonus: number; upgradeReq: { material: string; required: number; current: number }[] }; onContribute: (material: string) => void }) {
  return (
    <div className="glass-card-hover p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-arcane-600/30 border border-arcane-500/30">
          <Building2 className="w-5 h-5 text-arcane-300" />
        </div>
        <div>
          <h3 className="font-cinzel text-base font-semibold text-arcane-100">联合邮局</h3>
          <span className="inline-flex items-center gap-1 text-xs text-gold-300 bg-gold-300/10 px-2 py-0.5 rounded-full">
            Lv.{po.level}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="text-center">
          <div className="stat-value text-lg">+{po.speedBonus}%</div>
          <div className="stat-label">速度加成</div>
        </div>
        <div className="text-center">
          <div className="stat-value text-lg">+{po.deliveryBonus}%</div>
          <div className="stat-label">投递加成</div>
        </div>
      </div>
      <UpgradeReqs reqs={po.upgradeReq} onContribute={onContribute} />
    </div>
  )
}

function TeleportTowerCard({ tower, onContribute }: { tower: { id: string; level: number; rangeBonus: number; upgradeReq: { material: string; required: number; current: number }[] }; onContribute: (material: string) => void }) {
  return (
    <div className="glass-card-hover p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-arcane-600/30 border border-arcane-500/30">
          <Radio className="w-5 h-5 text-arcane-300" />
        </div>
        <div>
          <h3 className="font-cinzel text-base font-semibold text-arcane-100">传送塔</h3>
          <span className="inline-flex items-center gap-1 text-xs text-gold-300 bg-gold-300/10 px-2 py-0.5 rounded-full">
            Lv.{tower.level}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-center">
          <div className="w-6 bg-gradient-to-t from-arcane-600 to-arcane-400 rounded-t-full" style={{ height: `${Math.min(tower.level * 12, 80)}px` }} />
          <div className="text-xs text-slate-500 mt-1">塔高</div>
        </div>
        <div className="text-center flex-1">
          <div className="stat-value text-lg">+{tower.rangeBonus}%</div>
          <div className="stat-label">范围加成</div>
        </div>
      </div>
      <UpgradeReqs reqs={tower.upgradeReq} onContribute={onContribute} />
    </div>
  )
}

export default function Guild() {
  const { guild, guildMembers, contributeGuild, fetchGuildMembers } = useGameStore()
  const [tab, setTab] = useState<'postOffices' | 'towers'>('postOffices')

  useState(() => {
    fetchGuildMembers()
  })

  if (!guild) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="glass-card p-8 text-center text-slate-500">
          <Shield className="w-12 h-12 mx-auto mb-3 text-slate-600" />
          暂未加入公会
        </div>
      </div>
    )
  }

  const totalContrib = guild.members.reduce((sum, m) => sum + m.contribution, 0)
  const sortedMembers = [...guildMembers].sort((a, b) => b.contribution - a.contribution)

  const handleContribute = (material: string) => {
    contributeGuild(material, 5)
  }

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      <div className="glass-card p-6">
        <div className="flex items-center gap-4 mb-5">
          <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-arcane-500/30 to-gold-300/20 border border-arcane-500/30">
            <Shield className="w-7 h-7 text-arcane-300" />
          </div>
          <div>
            <h1 className="font-cinzel text-2xl font-bold text-arcane-100 flex items-center gap-3">
              {guild.name}
              <span className="text-sm text-gold-300 bg-gold-300/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Star className="w-3 h-3" />
                Lv.{guild.level}
              </span>
            </h1>
            <div className="flex items-center gap-2 text-sm text-slate-400 mt-1">
              <Users className="w-4 h-4" />
              {guild.members.length} 名成员
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="stat-value text-xl">{totalContrib}</div>
            <div className="stat-label">总贡献</div>
          </div>
          <div className="text-center">
            <div className="stat-value text-xl">{guild.jointPostOffices.length}</div>
            <div className="stat-label">联合邮局</div>
          </div>
          <div className="text-center">
            <div className="stat-value text-xl">{guild.teleportTowers.length}</div>
            <div className="stat-label">传送塔</div>
          </div>
        </div>
      </div>

      <section>
        <div className="flex items-center gap-4 mb-4">
          <h2 className="section-title flex items-center gap-2">
            <Building2 className="w-5 h-5 text-arcane-400" />
            设施建设
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setTab('postOffices')}
              className={`px-3 py-1 text-xs rounded-lg transition-colors ${tab === 'postOffices' ? 'bg-arcane-600/40 text-arcane-200 border border-arcane-500/30' : 'text-slate-500 hover:text-slate-300'}`}
            >
              联合邮局
            </button>
            <button
              onClick={() => setTab('towers')}
              className={`px-3 py-1 text-xs rounded-lg transition-colors ${tab === 'towers' ? 'bg-arcane-600/40 text-arcane-200 border border-arcane-500/30' : 'text-slate-500 hover:text-slate-300'}`}
            >
              传送塔
            </button>
          </div>
        </div>
        {tab === 'postOffices' ? (
          guild.jointPostOffices.length === 0 ? (
            <div className="glass-card p-8 text-center text-slate-500">暂无联合邮局</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {guild.jointPostOffices.map((po) => (
                <JointPostOfficeCard key={po.id} po={po} onContribute={handleContribute} />
              ))}
            </div>
          )
        ) : guild.teleportTowers.length === 0 ? (
          <div className="glass-card p-8 text-center text-slate-500">暂无传送塔</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {guild.teleportTowers.map((t) => (
              <TeleportTowerCard key={t.id} tower={t} onContribute={handleContribute} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="section-title mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-arcane-400" />
          成员列表
        </h2>
        {sortedMembers.length === 0 ? (
          <div className="glass-card p-8 text-center text-slate-500">暂无成员数据</div>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-mystic-border">
                  <th className="text-left px-4 py-3 stat-label">成员</th>
                  <th className="text-center px-4 py-3 stat-label">贡献值</th>
                  <th className="text-center px-4 py-3 stat-label">声望</th>
                  <th className="text-center px-4 py-3 stat-label">积分</th>
                  <th className="text-center px-4 py-3 stat-label">状态</th>
                </tr>
              </thead>
              <tbody>
                {sortedMembers.map((m) => (
                  <tr key={m.playerId} className="border-b border-mystic-border/50 hover:bg-mystic-card/50 transition-colors">
                    <td className="px-4 py-3 text-slate-200">{m.name ?? m.playerId}</td>
                    <td className="px-4 py-3 text-center font-mono text-gold-300">{m.contribution}</td>
                    <td className="px-4 py-3 text-center font-mono text-arcane-300">{m.reputation ?? '-'}</td>
                    <td className="px-4 py-3 text-center font-mono text-slate-300">{m.points ?? '-'}</td>
                    <td className="px-4 py-3 text-center">
                      <Circle className={`w-3 h-3 inline-block ${m.online ? 'text-emerald-400 fill-emerald-400' : 'text-slate-600 fill-slate-600'}`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
