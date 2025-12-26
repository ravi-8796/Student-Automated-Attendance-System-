# Student Attendance Monitoring and Analytics System

An automated student attendance monitoring system built with Next.js, featuring QR code-based attendance tracking, real-time analytics, and comprehensive reporting.

## Features

- **QR Code Attendance**: Generate and scan QR codes for quick attendance marking
- **Student Management**: Add, edit, and manage student information
- **Class Management**: Create and manage classes with instructor details
- **Session Management**: Schedule class sessions with QR code generation
- **Real-time Analytics**: View attendance trends, statistics, and insights
- **Student Portal**: Students can view their own attendance records
- **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

- **Frontend**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **QR Code**: react-qr-code and qrcode libraries
- **Charts**: Recharts for analytics visualization
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd studentnew
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma db push
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Admin Features

1. **Dashboard**: Overview of system statistics and quick actions
2. **Students**: Manage student information and enrollment
3. **Classes**: Create and manage academic classes
4. **Sessions**: Schedule class sessions and generate QR codes
5. **Attendance**: View and manage attendance records
6. **Analytics**: Comprehensive attendance analytics and reporting

### Student Features

1. **Student View**: Students can view their own attendance records
2. **QR Code Scanning**: Scan QR codes to mark attendance
3. **Attendance History**: View detailed attendance history by class

### QR Code System

1. **Generate QR Code**: Create sessions to automatically generate QR codes
2. **Display QR Code**: Show QR code in classroom for students to scan
3. **Scan QR Code**: Students scan QR code to mark attendance
4. **Automatic Status**: System automatically marks students as present, late, or absent

## Database Schema

The system uses the following main entities:

- **Students**: Student information and enrollment details
- **Classes**: Academic classes with instructor and schedule information
- **ClassSessions**: Individual class sessions with QR codes
- **Attendance**: Attendance records with timestamps and status
- **Admins**: System administrators and faculty

## API Endpoints

- `GET/POST /api/students` - Student management
- `GET/POST /api/classes` - Class management
- `GET/POST /api/sessions` - Session management
- `GET/POST /api/attendance` - Attendance records
- `POST /api/scan` - QR code scanning for attendance

## Features in Detail

### Attendance Tracking
- QR code generation for each class session
- Real-time attendance marking
- Automatic late detection (15-minute threshold)
- Status tracking: Present, Late, Absent

### Analytics Dashboard
- Daily attendance trends
- Class performance metrics
- Student attendance rates
- Monthly attendance patterns
- Top performing students and classes

### Responsive Design
- Mobile-friendly interface
- Touch-optimized QR code scanning
- Responsive navigation and layouts

## Development

### Database Management

```bash
# View database in Prisma Studio
npx prisma studio

# Reset database
npx prisma db push --force-reset

# Generate Prisma client
npx prisma generate
```

### Building for Production

```bash
npm run build
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.