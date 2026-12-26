CREATE DATABASE IF NOT EXISTS gurumitra;
USE gurumitra;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  phone VARCHAR(15) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('parent','mentor','admin') NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mentor_profiles (
  user_id INT PRIMARY KEY,
  name VARCHAR(100),
  area VARCHAR(100),
  latitude DECIMAL(9,6) NULL,
  longitude DECIMAL(9,6) NULL,
  is_available BOOLEAN NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE mentor_modes (
  mentor_id INT NOT NULL,
  mode ENUM('online','offline','group') NOT NULL,
  PRIMARY KEY (mentor_id, mode),
  FOREIGN KEY (mentor_id) REFERENCES mentor_profiles(user_id) ON DELETE CASCADE
);

CREATE TABLE subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE mentor_subjects (
  mentor_id INT NOT NULL,
  subject_id INT NOT NULL,
  PRIMARY KEY (mentor_id, subject_id),
  FOREIGN KEY (mentor_id) REFERENCES mentor_profiles(user_id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

CREATE TABLE tuition_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  parent_id INT NOT NULL,
  mentor_id INT NOT NULL,
  mode ENUM('online','offline','group') NOT NULL,
  area VARCHAR(100),
  status ENUM('pending','accepted','rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE request_subjects (
  request_id INT NOT NULL,
  subject_id INT NOT NULL,
  PRIMARY KEY (request_id, subject_id),
  FOREIGN KEY (request_id) REFERENCES tuition_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  sender_id INT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES tuition_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE demo_classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  type ENUM('online','offline') NOT NULL,
  scheduled_at DATETIME,
  status ENUM('planned','done','cancelled') NOT NULL DEFAULT 'planned',
  FOREIGN KEY (request_id) REFERENCES tuition_requests(id) ON DELETE CASCADE
);

CREATE TABLE support_tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('query','find_mentor_help','complaint') NOT NULL,
  message TEXT NOT NULL,
  status ENUM('open','closed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO subjects (name) VALUES
('Maths'),('Physics'),('Chemistry'),('English'),
('Telugu'),('Hindi'),('Coding'),('Computer Basics');
