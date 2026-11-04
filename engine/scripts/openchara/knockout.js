// Pure knockout decision: a character hit down to (or below) the knockout floor, while her owner is online, is knocked
// out instead of dying. Once scheduled, further hits must not schedule it again (the deferred despawn is still pending).

export function shouldKnockOut({ hp, knockoutHp, ownerOnline, alreadyScheduled }) {
    return hp > 0 && hp <= knockoutHp && Boolean(ownerOnline) && !alreadyScheduled;
}
