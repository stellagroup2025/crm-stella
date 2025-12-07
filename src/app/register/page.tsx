import { SignUpForm } from '@/ui/auth/signup-form'
import Link from 'next/link'

export default function RegisterPage() {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="flex flex-col items-center space-y-4">
                <SignUpForm />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Already have an account?{' '}
                    <Link href="/login" className="font-medium underline underline-offset-4">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    )
}
