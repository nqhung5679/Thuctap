export const getErrorMessage = (error: unknown): string => {
    if (!error) return 'An unknown error occurred.'
  
    const errData = (error as any)?.data
    if (errData) {
      if (errData.error?.message) return errData.error.message
      if (errData.message) return errData.message
    }
  
    if (error instanceof Error) return error.message
    if ((error as any)?.message) return (error as any).message
  
    return 'Failed to process request. Please try again.'
  }