// JavaScript project: JSDoc typedefs provide editor hints without TypeScript.
/** @typedef {'Pending'|'In Progress'|'Resolved'|'Rejected'} ComplaintStatus */
/** @typedef {'Academic'|'Hostel'|'Transport'|'IT Support'|'Facilities'|'Maintenance'} Department */
/** @typedef {'Low'|'Medium'|'High'} Priority */
/** @typedef {'student'|'admin'|'staff'} UserRole */
/** @typedef {{uid:string,name:string,email:string,rollNumber:string,role:UserRole,fcmToken?:string}} AppUser */
/** @typedef {{id:string,studentId:string,studentName:string,studentRoll:string,title:string,description:string,department:Department,status:ComplaintStatus,priority:Priority,aiConfidence:number,imageUrls:string[],adminResponse?:string,createdAt?:any,updatedAt?:any}} Complaint */
