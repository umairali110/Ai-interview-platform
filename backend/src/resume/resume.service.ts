import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ResumeService {
  constructor(private prisma: PrismaService) {}

  async processUpload(userId: string, file: Express.Multer.File) {
    let parsedText = '';
    let skills: string[] = [];

    try {
      if (file.mimetype === 'application/pdf') {
        // PDF parsing
        const pdfParse = require('pdf-parse');
        const parsed = await pdfParse(file.buffer);
        parsedText = parsed.text;
      } else if (file.mimetype === 'text/plain') {
        // Plain text
        parsedText = file.buffer.toString('utf-8');
      } else if (
        file.mimetype === 'application/msword' ||
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        // DOC/DOCX parsing
        const mammoth = require('mammoth');
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        parsedText = result.value;
      } else {
        // Fallback — try to read as text
        parsedText = file.buffer.toString('utf-8');
      }

      console.log('Resume parsed successfully, length:', parsedText.length);

      // Skill extraction
      const skillBank = [
        'React', 'Vue', 'Angular', 'Next.js', 'TypeScript', 'JavaScript',
        'Node.js', 'Express', 'NestJS', 'Python', 'Django', 'FastAPI',
        'Java', 'Spring', 'C++', 'C#', '.NET', 'PHP', 'Laravel',
        'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'GraphQL', 'REST',
        'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'CI/CD',
        'Git', 'Linux', 'Tailwind', 'Flutter', 'React Native', 'Swift',
        'Kotlin', 'Figma', 'Adobe XD', 'Sass', 'Webpack', 'Vite',
      ];

      skills = skillBank.filter((s) =>
        parsedText.toLowerCase().includes(s.toLowerCase()),
      );

      console.log('Skills found:', skills);
    } catch (err) {
      console.error('File parse error:', err);
      parsedText = file.buffer.toString('utf-8').slice(0, 5000) || 'Could not parse file';
    }

    return this.prisma.resume.create({
      data: {
        userId,
        fileUrl: `uploads/${file.originalname}`,
        fileName: file.originalname,
        parsedText,
        skills,
      },
    });
  }
}