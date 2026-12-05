import {firestore, storage} from './firebase';
export async function submitComplaint({
  user,
  title,
  description,
  images = [],
  priority = 'Medium',
}) {
  const imageUrls = [];
  for (let i = 0; i < images.length && i < 3; i++) {
    const image = images[i];
    if (!image.uri) continue;
    const path = `complaints/${user.uid}/${Date.now()}_${i}.jpg`;
    const ref = storage().ref(path);
    await ref.putFile(image.uri, {contentType: 'image/jpeg'});
    imageUrls.push(await ref.getDownloadURL());
  }
  const now = firestore.FieldValue.serverTimestamp();
  const ref = await firestore()
    .collection('complaints')
    .add({
      studentId: user.uid,
      studentName: user.name || user.displayName || 'Student',
      studentRoll: user.rollNumber || '',
      title: title.trim(),
      description: description.trim(),
      department: 'Unassigned',
      status: 'Pending',
      priority,
      aiConfidence: 0,
      aiSuggestedDepartment: 'Unassigned',
      finalDepartment: 'Unassigned',
      classificationStatus: 'queued',
      emailStatus: 'queued',
      imageUrls,
      createdAt: now,
      updatedAt: now,
    });
  await firestore()
    .collection('complaint_updates')
    .add({
      complaintId: ref.id,
      performedBy: user.uid,
      performedByName: user.name || 'Student',
      oldStatus: '',
      newStatus: 'Pending',
      note: 'Complaint submitted',
      createdAt: now,
    });
  return {id: ref.id};
}
export function listenMyComplaints(uid, onData, onError) {
  return firestore()
    .collection('complaints')
    .where('studentId', '==', uid)
    .onSnapshot(
      snapshot =>
        onData(
          snapshot.docs
            .map(d => ({id: d.id, ...d.data()}))
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis?.() || 0) -
                (a.createdAt?.toMillis?.() || 0),
            ),
        ),
      onError,
    );
}
export function listenAllComplaints(onData, onError) {
  return firestore()
    .collection('complaints')
    .onSnapshot(
      snapshot =>
        onData(
          snapshot.docs
            .map(d => ({id: d.id, ...d.data()}))
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis?.() || 0) -
                (a.createdAt?.toMillis?.() || 0),
            ),
        ),
      onError,
    );
}
export function listenComplaint(id, onData, onError) {
  return firestore()
    .collection('complaints')
    .doc(id)
    .onSnapshot(
      doc => onData(doc.exists ? {id: doc.id, ...doc.data()} : null),
      onError,
    );
}
export function listenComplaintUpdates(id, onData, onError) {
  return firestore()
    .collection('complaint_updates')
    .where('complaintId', '==', id)
    .onSnapshot(
      s =>
        onData(
          s.docs
            .map(d => ({id: d.id, ...d.data()}))
            .sort(
              (a, b) =>
                (a.createdAt?.toMillis?.() || 0) -
                (b.createdAt?.toMillis?.() || 0),
            ),
        ),
      onError,
    );
}
export async function updateComplaintAsAdmin({
  complaint,
  admin,
  status,
  response,
  note,
}) {
  const now = firestore.FieldValue.serverTimestamp();
  const batch = firestore().batch();
  const ref = firestore().collection('complaints').doc(complaint.id);
  const update = {status, adminResponse: response.trim(), updatedAt: now};
  if (status === 'Resolved') update.resolvedAt = now;
  batch.update(ref, update);
  batch.set(firestore().collection('complaint_updates').doc(), {
    complaintId: complaint.id,
    performedBy: admin.uid,
    performedByName: admin.name || 'Administrator',
    oldStatus: complaint.status,
    newStatus: status,
    note: note || response.trim() || 'Status updated',
    createdAt: now,
  });
  batch.set(firestore().collection('users').doc(complaint.studentId).collection('notifications').doc(), {
    title: `Complaint ${status}`,
    body: `${complaint.title}: ${note || response.trim() || `Status changed to ${status}.`}`,
    type: 'complaint_status', complaintId: complaint.id, read: false, createdAt: now,
  });
  await batch.commit();
}
