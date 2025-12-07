import { LoginForm } from '@/ui/auth/login-form'
import Link from 'next/link'

export default function LoginPage() {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="flex flex-col items-center space-y-4">
                <LoginForm />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Don't have an account?{' '}
                    <Link href="/register" className="font-medium underline underline-offset-4">
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    )
}
