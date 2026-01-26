import { db } from '../lib/db/drizzle';
import { programs } from '../lib/db/schema';
import { sql } from 'drizzle-orm';

async function addInstructorAvatarField() {
  try {
    console.log('Adding instructor_avatar_url column to programs table...');

    await db.execute(sql`
      ALTER TABLE programs ADD COLUMN IF NOT EXISTS instructor_avatar_url varchar(500);
    `);

    console.log('✅ Column added successfully!');

    // Update some existing programs with sample avatar URLs
    console.log('Adding sample avatar URLs to existing programs...');

    const sampleAvatars = [
      'https://api.dicebear.com/7.x/avataaars/svg?seed=instructor1',
      'https://api.dicebear.com/7.x/avataaars/svg?seed=instructor2',
      'https://api.dicebear.com/7.x/avataaars/svg?seed=instructor3',
      'https://api.dicebear.com/7.x/avataaars/svg?seed=instructor4',
      'https://api.dicebear.com/7.x/avataaars/svg?seed=instructor5',
    ];

    const allPrograms = await db.select({ id: programs.id }).from(programs);

    for (let i = 0; i < allPrograms.length; i++) {
      const program = allPrograms[i];
      const avatarUrl = sampleAvatars[i % sampleAvatars.length];

      await db.update(programs)
        .set({ instructorAvatarUrl: avatarUrl })
        .where(sql`${programs.id} = ${program.id}`);

      console.log(`✅ Updated program ${program.id} with avatar: ${avatarUrl}`);
    }

    console.log('✅ All programs updated with instructor avatars!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

addInstructorAvatarField();
