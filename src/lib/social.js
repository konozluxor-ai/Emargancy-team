import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { auth, OWNER_EMAIL } from './auth'
import { db as appDb, GROUP_KEY, normalizeDoc, safeId } from './db'
import { firebaseAuth, firestore, handleFirestoreError, OperationType } from './firebase'

export const social = {
  async getMyRole() {
    const u = auth.getCurrentUser()
    if (!u) return null
    let memberSnap = null
    try {
      memberSnap = await getDoc(doc(firestore, 'groupMembers', u.id))
    } catch (err) {
      if (err?.code === 'permission-denied') return null
      throw err
    }
    const memberRole = memberSnap.exists() ? memberSnap.data()?.role || 'member' : null

    try {
      const cfgSnap = await getDoc(doc(firestore, 'groupConfig', 'main'))
      if (cfgSnap.exists()) {
        if (cfgSnap.data()?.ownerId === u.id) return 'owner'
        return memberRole === 'owner' ? 'member' : memberRole
      }
      if (auth.isAppOwner()) return 'owner'
      return memberRole
    } catch (err) {
      if (err?.code === 'permission-denied') {
        return memberRole === 'owner' ? 'member' : memberRole
      }
      throw err
    }
  },

  async isOwner() {
    return (await this.getMyRole()) === 'owner'
  },

  async canAdmin() {
    const role = await this.getMyRole()
    return role === 'owner' || role === 'admin'
  },

  async bootstrapOwnerIfUnclaimed() {
    const u = auth.getCurrentUser()
    if (!u || !auth.isAppOwner()) return false
    const cfgRef = doc(firestore, 'groupConfig', 'main')
    let cfgSnap = null
    try {
      cfgSnap = await getDoc(cfgRef)
    } catch (err) {
      if (err?.code === 'permission-denied') return false
      throw err
    }
    if (cfgSnap.exists() && cfgSnap.data()?.ownerId !== u.id) {
      return false
    }
    try {
      if (!cfgSnap.exists()) {
        await setDoc(cfgRef, {
          ownerId: u.id,
          ownerEmail: u.email || OWNER_EMAIL,
          closed: true,
          name: 'فريق الطوارئ',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      const gmRef = doc(firestore, 'groupMembers', u.id)
      const gmSnap = await getDoc(gmRef)
      if (!gmSnap.exists()) {
        await setDoc(gmRef, {
          userId: u.id,
          groupId: GROUP_KEY,
          role: 'owner',
          displayName: (u.displayName || '').slice(0, 100),
          photoUrl: (u.photoURL || '').slice(0, 300000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      return true
    } catch (err) {
      if (err?.code === 'permission-denied') return false
      handleFirestoreError(err, OperationType.WRITE, 'groupConfig/main')
      return false
    }
  },

  async claimGroupOwnership() {
    const u = auth.getCurrentUser()
    if (!u || !auth.isAppOwner()) return false
    const ref = doc(firestore, 'groupConfig', 'main')
    try {
      const snap = await getDoc(ref)
      if (snap.exists()) {
        return snap.data()?.ownerId === u.id
      }
      await setDoc(ref, {
        ownerId: u.id,
        ownerEmail: u.email || OWNER_EMAIL,
        closed: true,
        name: 'فريق الطوارئ',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
      return true
    } catch (err) {
      if (err?.code === 'permission-denied') return false
      handleFirestoreError(err, OperationType.WRITE, 'groupConfig/main')
    }
  },

  async joinGroup() {
    const u = auth.getCurrentUser()
    if (!u) return false
    let isOwnerAccount = false
    try {
      const cfgSnap = await getDoc(doc(firestore, 'groupConfig', 'main'))
      isOwnerAccount = cfgSnap.exists() ? cfgSnap.data()?.ownerId === u.id : auth.isAppOwner()
    } catch {
      isOwnerAccount = false
    }
    const role = isOwnerAccount ? 'owner' : 'member'
    const ref = doc(firestore, 'groupMembers', u.id)
    try {
      const snap = await getDoc(ref)
      if (!snap.exists()) {
        await setDoc(ref, {
          userId: u.id,
          groupId: GROUP_KEY,
          role,
          displayName: (u.displayName || '').slice(0, 100),
          photoUrl: (u.photoURL || '').slice(0, 300000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `groupMembers/${u.id}`)
    }
  },

  async setGroupClosed(_group, closed) {
    const ref = doc(firestore, 'groupConfig', 'main')
    try {
      const snap = await getDoc(ref)
      if (snap.exists()) {
        await updateDoc(ref, {
          closed: !!closed,
          updatedAt: serverTimestamp(),
        })
      } else if (auth.isAppOwner()) {
        const u = auth.getCurrentUser()
        await setDoc(ref, {
          ownerId: u?.id || firebaseAuth.currentUser?.uid || '',
          ownerEmail: u?.email || OWNER_EMAIL,
          closed: !!closed,
          name: 'فريق الطوارئ',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'groupConfig/main')
    }
  },

  async getGroupMembers() {
    try {
      const q = query(collection(firestore, 'groupMembers'), where('groupId', '==', GROUP_KEY))
      const snap = await getDocs(q)
      return snap.docs.map(normalizeDoc).filter(Boolean)
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'groupMembers')
      return []
    }
  },

  async inviteToGroup(_group, memberId) {
    const uid = safeId(memberId)
    if (!uid) throw new Error('missing uid')
    const req = await appDb.getShared('joinRequests', uid).catch(() => null)
    const ref = doc(firestore, 'groupMembers', uid)
    try {
      const snap = await getDoc(ref)
      if (!snap.exists()) {
        await setDoc(ref, {
          userId: uid,
          groupId: GROUP_KEY,
          role: 'member',
          displayName: String(req?.name || '').slice(0, 100),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      if (req) {
        await appDb
          .upsertShared(
            'members',
            {
              name: req.name || 'عضو',
              email: req.email || '',
              birthdate: req.birthdate || '',
              phone: req.phone || '',
              whatsapp: req.whatsapp || req.phone || '',
              address: req.address || '',
              removed: false,
            },
            uid,
          )
          .catch(() => {})
      }
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `groupMembers/${uid}`)
    }
  },

  async appointAdmin(_group, memberId) {
    const uid = safeId(memberId)
    if (!uid) return false
    try {
      await updateDoc(doc(firestore, 'groupMembers', uid), {
        role: 'admin',
        updatedAt: serverTimestamp(),
      })
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `groupMembers/${uid}`)
    }
  },

  async revokeAdmin(_group, memberId) {
    const uid = safeId(memberId)
    if (!uid) return false
    try {
      await updateDoc(doc(firestore, 'groupMembers', uid), {
        role: 'member',
        updatedAt: serverTimestamp(),
      })
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `groupMembers/${uid}`)
    }
  },

  async leaveGroup() {
    const uid = auth.getCurrentUser()?.id
    if (!uid) return false
    try {
      await deleteDoc(doc(firestore, 'groupMembers', uid))
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `groupMembers/${uid}`)
    }
  },

  async transferOwnershipAndStepDown(_group, { newOwnerId, assistantId, removeSelf = false } = {}) {
    const me = auth.getCurrentUser()
    if (!me?.id) throw new Error('missing current user')
    const nextOwnerUid = safeId(newOwnerId)
    const nextAdminUid = safeId(assistantId)
    if (!nextOwnerUid || !nextAdminUid) {
      throw new Error('must select replacement owner and assistant')
    }
    if (nextOwnerUid === me.id || nextAdminUid === me.id) {
      throw new Error('cannot appoint self as replacement')
    }
    if (nextOwnerUid === nextAdminUid) {
      throw new Error('replacement owner and assistant must be different members')
    }

    const myRole = await this.getMyRole()
    if (myRole !== 'owner') {
      throw new Error('only current owner can transfer ownership')
    }

    const cfgRef = doc(firestore, 'groupConfig', 'main')
    const [cfgSnap, nextOwnerGmSnap, nextAdminGmSnap, myGmSnap, nextOwnerContactSnap, roster] =
      await Promise.all([
        getDoc(cfgRef),
        getDoc(doc(firestore, 'groupMembers', nextOwnerUid)),
        getDoc(doc(firestore, 'groupMembers', nextAdminUid)),
        getDoc(doc(firestore, 'groupMembers', me.id)),
        getDoc(doc(firestore, 'memberContacts', nextOwnerUid)).catch(() => null),
        this.getGroupMembers(),
      ])

    if (!nextOwnerGmSnap.exists() || !nextAdminGmSnap.exists()) {
      throw new Error('selected members must already be in team')
    }

    const prevOwnerEmail = cfgSnap.exists() ? cfgSnap.data()?.ownerEmail : me.email || OWNER_EMAIL
    const nextOwnerEmail = String(
      nextOwnerContactSnap?.data()?.email || prevOwnerEmail || 'owner@team.app',
    ).slice(0, 200)

    let selfDocs = []
    if (removeSelf) {
      selfDocs = await Promise.all([
        getDoc(doc(firestore, 'members', me.id)).catch(() => null),
        getDoc(doc(firestore, 'memberContacts', me.id)).catch(() => null),
        getDoc(doc(firestore, 'presence', me.id)).catch(() => null),
        getDoc(doc(firestore, 'wireless', me.id)).catch(() => null),
        getDoc(doc(firestore, 'wirelessCustom', me.id)).catch(() => null),
      ])
    }

    const batch = writeBatch(firestore)

    if (cfgSnap.exists()) {
      batch.update(cfgRef, {
        ownerId: nextOwnerUid,
        ownerEmail: nextOwnerEmail,
        updatedAt: serverTimestamp(),
      })
    } else {
      batch.set(cfgRef, {
        ownerId: nextOwnerUid,
        ownerEmail: nextOwnerEmail,
        closed: true,
        name: 'فريق الطوارئ',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }

    batch.update(doc(firestore, 'groupMembers', nextOwnerUid), {
      role: 'owner',
      updatedAt: serverTimestamp(),
    })

    for (const r of roster || []) {
      const rid = r.userId || r.id
      if (r.role === 'admin' && rid && rid !== nextAdminUid && rid !== nextOwnerUid && rid !== me.id) {
        batch.update(doc(firestore, 'groupMembers', rid), {
          role: 'member',
          updatedAt: serverTimestamp(),
        })
      }
    }

    batch.update(doc(firestore, 'groupMembers', nextAdminUid), {
      role: 'admin',
      updatedAt: serverTimestamp(),
    })

    if (removeSelf) {
      if (myGmSnap.exists()) {
        batch.delete(doc(firestore, 'groupMembers', me.id))
      }
      const cols = ['members', 'memberContacts', 'presence', 'wireless', 'wirelessCustom']
      selfDocs.forEach((snap, idx) => {
        if (snap?.exists()) {
          batch.delete(doc(firestore, cols[idx], me.id))
        }
      })
    } else if (myGmSnap.exists()) {
      batch.update(doc(firestore, 'groupMembers', me.id), {
        role: 'member',
        updatedAt: serverTimestamp(),
      })
    }

    try {
      await batch.commit()
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'groupConfig/main')
      return false
    }
  },

  async deleteMemberPermanently(_group, memberId) {
    const uid = safeId(memberId)
    const me = auth.getCurrentUser()
    if (!uid) throw new Error('missing uid')
    if (me?.id && uid === me.id) throw new Error('cannot delete self')

    const myRole = await this.getMyRole()
    if (myRole !== 'owner' && myRole !== 'admin') {
      throw new Error('only manager or assistant can delete members')
    }

    const gmRef = doc(firestore, 'groupMembers', uid)
    const gmSnap = await getDoc(gmRef).catch(() => null)
    if (gmSnap?.exists() && gmSnap.data()?.role === 'owner') {
      throw new Error('cannot delete team owner')
    }
    const cfgSnap = await getDoc(doc(firestore, 'groupConfig', 'main')).catch(() => null)
    if (cfgSnap?.exists() && cfgSnap.data()?.ownerId === uid) {
      throw new Error('cannot delete team owner')
    }

    const deleteWhere = async (colName, field) => {
      try {
        const q = query(
          collection(firestore, colName),
          where('groupId', '==', GROUP_KEY),
          where(field, '==', uid),
        )
        const snap = await getDocs(q)
        await Promise.allSettled(snap.docs.map((d) => deleteDoc(d.ref)))
      } catch {
        /* ignore individual query failures */
      }
    }

    const deleteDocSafe = async (colName, docId) => {
      try {
        const ref = doc(firestore, colName, docId)
        const snap = await getDoc(ref)
        if (snap.exists()) await deleteDoc(ref)
      } catch {
        /* ignore missing/permission edge */
      }
    }

    await Promise.allSettled([
      deleteWhere('responses', 'userId'),
      deleteWhere('missionIdeas', 'userId'),
      deleteWhere('missions', 'memberId'),
      deleteWhere('missions', 'byId'),
      deleteWhere('calls', 'toId'),
      deleteWhere('calls', 'byId'),
      deleteWhere('alerts', 'byId'),
      deleteWhere('disasters', 'byId'),
      deleteWhere('messages', 'byId'),
      deleteWhere('wirelessMessages', 'byId'),
      deleteWhere('scheduledReminders', 'targetId'),
      deleteWhere('scheduledReminders', 'byId'),
      deleteDocSafe('members', uid),
      deleteDocSafe('memberContacts', uid),
      deleteDocSafe('joinRequests', uid),
      deleteDocSafe('presence', uid),
      deleteDocSafe('wireless', uid),
      deleteDocSafe('wirelessCustom', uid),
    ])

    try {
      const snap = await getDoc(gmRef)
      if (snap.exists()) await deleteDoc(gmRef)
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `groupMembers/${uid}`)
      return false
    }
  },
}
