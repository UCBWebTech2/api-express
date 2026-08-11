// models/user.entity.js
class User {
    constructor({ staff_id, username, password }) {
        this.staff_id = staff_id;
        this.username = username;
        this.password = password;
    }
}
// insert into staff(first_name,last_name,address_id,store_id,username,password) values (' ',' ',3,1,'jhon','Admin.123')
module.exports = User;
