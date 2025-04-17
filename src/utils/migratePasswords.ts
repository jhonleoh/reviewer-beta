import { subjects, type Subject } from "@/data/subjects";
import { API_ENDPOINTS, apiFetch } from "@/config/apiConfig";

interface SimpleSubject {
  id: string;
  title: string;
  isPrivate: boolean;
  passwordHash?: string;
}

/**
 * This utility helps migrate existing file-based subject passwords to the server.
 * It should be used by an admin through the console in development or during initial setup.
 */
export const migrateFilePasswordsToServer = async (): Promise<{ success: boolean, message: string, results: any[] }> => {
  if (!localStorage.getItem('admin_token')) {
    console.error('Admin token not found. Please log in as admin first.');
    return {
      success: false,
      message: 'Admin token not found. Please log in as admin first.',
      results: []
    };
  }

  const privateSubjects = subjects
    .filter(s => s.isPrivate && s.passwordHash)
    .map(({ id, title, isPrivate, passwordHash }: Subject): SimpleSubject => ({
      id,
      title,
      isPrivate,
      passwordHash
    }));

  if (privateSubjects.length === 0) {
    return {
      success: false,
      message: 'No private subjects with passwords found in the client code.',
      results: []
    };
  }

  const results = [];
  let migrationSuccess = true;

  // "Decrypt" and re-"encrypt" each password with server's method
  // This is a placeholder since we don't know the original passwords
  // In a real migration, you'd either need the original passwords or a way to
  // convert between hash formats
  console.log(`Found ${privateSubjects.length} private subjects to migrate`);

  for (const subject of privateSubjects) {
    try {
      console.log(`Migrating ${subject.title} (${subject.id})...`);

      // In a real migration, you'd have the proper passwords
      // For now, we'll create a placeholder password based on subject ID
      // THIS IS NOT SECURE and only for demonstration
      const placeholderPassword = `secure-${subject.id}-password`;

      const result = await apiFetch(API_ENDPOINTS.SUBJECTS.UPDATE_PASSWORD, {
        method: 'POST',
        body: JSON.stringify({
          subjectId: subject.id,
          password: placeholderPassword
        })
      });

      results.push({
        subjectId: subject.id,
        success: true,
        result
      });

      console.log(`✅ Migrated ${subject.title}`);
    } catch (error) {
      console.error(`❌ Failed to migrate ${subject.title}:`, error);
      results.push({
        subjectId: subject.id,
        success: false,
        error: String(error)
      });
      migrationSuccess = false;
    }
  }

  return {
    success: migrationSuccess,
    message: migrationSuccess
      ? `Successfully migrated ${results.filter(r => r.success).length} of ${privateSubjects.length} subjects`
      : `Failed to migrate some subjects. Check the results for details.`,
    results
  };
};

/**
 * For development and testing only
 * This function dumps the current passwords from the server
 */
export const dumpServerPasswords = async () => {
  if (!localStorage.getItem('admin_token')) {
    console.error('Admin token not found. Please log in as admin first.');
    return;
  }

  try {
    const passwords = await apiFetch(API_ENDPOINTS.SUBJECTS.GET_ALL_PASSWORDS);
    console.table(passwords);
    return passwords;
  } catch (error) {
    console.error('Failed to fetch passwords:', error);
    return null;
  }
};
