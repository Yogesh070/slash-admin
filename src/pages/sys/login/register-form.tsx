import { type RegisterReq } from "@/api/services/userService";
import { useSignUp } from "@/store/userStore";
import { Button } from "@/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/ui/form";
import { Input } from "@/ui/input";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ReturnButton } from "./components/ReturnButton";
import { LoginStateEnum, useLoginStateContext } from "./providers/login-provider";
import { useState } from "react";
import { Loader2 } from "lucide-react";

function RegisterForm() {
	const { t } = useTranslation();
	const { loginState, backToLogin } = useLoginStateContext();
	const [loading, setLoading] = useState(false);

	const signUp = useSignUp();

	const form = useForm<RegisterReq & { confirmPassword: string }>({
		defaultValues: {
			email: "",
			first_name: "",
			last_name: "",
			password: "",
			phone_number: "",
			confirmPassword: "",
		},
	});

	const onFinish = async (values: RegisterReq & { confirmPassword: string }) => {
		setLoading(true);
		try {
			const { confirmPassword, ...registerData } = values;
			await signUp(registerData);
			backToLogin();
		} finally {
			setLoading(false);
		}
	};

	if (loginState !== LoginStateEnum.REGISTER) return null;

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onFinish)} className="space-y-4">
				<div className="flex flex-col items-center gap-2 text-center">
					<h1 className="text-2xl font-bold">{t("sys.login.signUpFormTitle")}</h1>
				</div>

				<FormField
					control={form.control}
					name="first_name"
					rules={{ 
						required: "First name is required",
						minLength: { value: 1, message: "First name must be at least 1 character" },
						maxLength: { value: 100, message: "First name must be less than 100 characters" }
					}}
					render={({ field }) => (
						<FormItem>
							<FormLabel>First Name</FormLabel>
							<FormControl>
								<Input placeholder="Enter your first name" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="last_name"
					rules={{ 
						required: "Last name is required",
						minLength: { value: 1, message: "Last name must be at least 1 character" },
						maxLength: { value: 100, message: "Last name must be less than 100 characters" }
					}}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Last Name</FormLabel>
							<FormControl>
								<Input placeholder="Enter your last name" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="email"
					rules={{ 
						required: "Email is required",
						pattern: {
							value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
							message: "Invalid email address"
						},
						maxLength: { value: 255, message: "Email must be less than 255 characters" }
					}}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Email</FormLabel>
							<FormControl>
								<Input type="email" placeholder="Enter your email" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="phone_number"
					rules={{ 
						maxLength: { value: 20, message: "Phone number must be less than 20 characters" }
					}}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Phone Number (Optional)</FormLabel>
							<FormControl>
								<Input type="tel" placeholder="Enter your phone number" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="password"
					rules={{ 
						required: "Password is required",
						minLength: { value: 8, message: "Password must be at least 8 characters" },
						maxLength: { value: 128, message: "Password must be less than 128 characters" }
					}}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Password</FormLabel>
							<FormControl>
								<Input type="password" placeholder="Enter your password (8-128 characters)" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="confirmPassword"
					rules={{
						required: "Please confirm your password",
						validate: (value) => value === form.getValues("password") || "Passwords do not match",
					}}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Confirm Password</FormLabel>
							<FormControl>
								<Input type="password" placeholder="Confirm your password" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<Button type="submit" className="w-full" disabled={loading}>
					{loading && <Loader2 className="animate-spin mr-2" />}
					{t("sys.login.registerButton")}
				</Button>

				<div className="mb-2 text-xs text-gray">
					<span>{t("sys.login.registerAndAgree")}</span>
					<a href="./" className="text-sm underline! text-primary!">
						{t("sys.login.termsOfService")}
					</a>
					{" & "}
					<a href="./" className="text-sm underline! text-primary!">
						{t("sys.login.privacyPolicy")}
					</a>
				</div>

				<ReturnButton onClick={backToLogin} />
			</form>
		</Form>
	);
}

export default RegisterForm;
